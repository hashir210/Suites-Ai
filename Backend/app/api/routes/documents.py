import os
import shutil
import time
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.config import settings
from app.api.dependencies.auth import get_current_user
from app.schemas.document import DocumentOut
from app.models.user import User
from app.models.case import Case
from app.models.document import Document
from app.models.case_assignment import CaseAssignment
from app.repositories import document_repo, case_repo, activity_repo
from app.services.notification_service import notification_service

router = APIRouter()

@router.post("/", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
def upload_document(
    case_id: int = Form(...),
    document_type: str = Form(...), # EVIDENCE, LEGAL_DOCUMENT, etc.
    visibility: str = Form("PUBLIC_TO_CASE"), # PUBLIC_TO_CASE, LAWYERS_ONLY, JUDGE_ONLY, ADMIN_ONLY
    description: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    case = case_repo.get(db, case_id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
        
    # Check upload permissions
    role = current_user.role.upper()
    authorized = False
    
    if role == "ADMIN":
        authorized = True
    elif role == "CLIENT" and case.client_id == current_user.id:
        authorized = True
        # Clients cannot set document visibility other than PUBLIC_TO_CASE or CLIENT_UPLOAD
        visibility = "PUBLIC_TO_CASE"
    elif role == "JUDGE" and case.assigned_judge_id == current_user.id:
        authorized = True
        if document_type.upper() != "VERDICT":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Judges are only authorized to upload document files under the 'VERDICT' category."
            )
    elif role == "LAWYER":
        is_assigned = db.query(CaseAssignment).filter(
            CaseAssignment.case_id == case_id,
            CaseAssignment.lawyer_id == current_user.id
        ).first()
        if is_assigned:
            authorized = True
            
    if not authorized:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have permission to upload files to this case")
        
    # Verify file name and extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    # Support most standard document types
    allowed_exts = [".pdf", ".doc", ".docx", ".txt", ".rtf", ".png", ".jpg", ".jpeg"]
    if file_ext not in allowed_exts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File type not supported. Allowed: PDF, DOC, DOCX, TXT, RTF, images."
        )
        
    # Ensure uploads directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # Save document with unique name
    filename = f"case_{case_id}_{int(time.time())}_{file.filename.replace(' ', '_')}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not save document file: {str(e)}"
        )
        
    # Create DB entry
    db_doc = Document(
        case_id=case_id,
        uploaded_by_id=current_user.id,
        document_type=document_type.upper(),
        file_name=file.filename,
        file_url=f"/static/documents/{filename}",
        visibility=visibility.upper(),
        description=description
    )
    
    created = document_repo.create(db, obj_in=db_doc)
    
    # Notify case parties depending on upload
    # E.g. if Client uploads, notify Lawyer and Judge. If Judge uploads court order, notify client and lawyer
    if role == "CLIENT":
        # Notify lawyers and judge
        if case.assigned_judge_id:
            notification_service.create_notification(
                db, case.assigned_judge_id, "New Client Evidence", f"Client uploaded '{created.file_name}' to Case #{case.id}."
            )
        assignments = db.query(CaseAssignment).filter(CaseAssignment.case_id == case.id).all()
        for assign in assignments:
            notification_service.create_notification(
                db, assign.lawyer_id, "New Client Evidence", f"Client uploaded '{created.file_name}' to Case #{case.id}."
            )
    else:
        # Notify client if public to case
        if created.visibility == "PUBLIC_TO_CASE":
            notification_service.create_notification(
                db, case.client_id, "New Case Document", f"A new document '{created.file_name}' was uploaded to your case by {current_user.full_name}."
            )
            
    # Log audit
    log = activity_repo.model(
        user_id=current_user.id,
        action="UPLOAD_DOCUMENT",
        description=f"Uploaded document '{created.file_name}' for Case #{case_id}."
    )
    activity_repo.create(db, obj_in=log)
    
    return created

@router.get("/case/{case_id}", response_model=List[DocumentOut])
def list_documents(
    case_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    case = case_repo.get(db, case_id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
        
    # Check case membership
    role = current_user.role.upper()
    is_member = False
    
    if role == "ADMIN":
        is_member = True
    elif role == "CLIENT" and case.client_id == current_user.id:
        is_member = True
    elif role == "JUDGE" and case.assigned_judge_id == current_user.id:
        is_member = True
    elif role == "LAWYER":
        is_assigned = db.query(CaseAssignment).filter(
            CaseAssignment.case_id == case_id,
            CaseAssignment.lawyer_id == current_user.id
        ).first()
        if is_assigned:
            is_member = True
            
    if not is_member:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        
    # Fetch and filter documents by visibility
    docs = db.query(Document).filter(Document.case_id == case_id).all()
    
    filtered_docs = []
    for doc in docs:
        doc_vis = doc.visibility.upper()
        if role == "ADMIN":
            filtered_docs.append(doc)
        elif doc_vis == "PUBLIC_TO_CASE":
            filtered_docs.append(doc)
        elif doc_vis == "LAWYERS_ONLY" and role in ["LAWYER", "ADMIN"]:
            filtered_docs.append(doc)
        elif doc_vis == "JUDGE_ONLY" and role in ["JUDGE", "ADMIN"]:
            filtered_docs.append(doc)
        elif doc_vis == "ADMIN_ONLY" and role == "ADMIN":
            filtered_docs.append(doc)
            
    return filtered_docs
