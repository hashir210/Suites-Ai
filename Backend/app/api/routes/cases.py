from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.api.dependencies.auth import get_current_user, RoleChecker
from app.schemas.case import CaseCreate, CaseOut, CaseUpdate, CaseAssignLawyers
from app.models.user import User
from app.models.case import Case
from app.models.case_assignment import CaseAssignment
from app.repositories import case_repo, user_repo
from app.services.case_service import case_service

router = APIRouter()

@router.post("/", response_model=CaseOut, status_code=status.HTTP_201_CREATED)
def file_case(
    case_in: CaseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["CLIENT", "ADMIN"]))
):
    client_id = current_user.id
    if current_user.role.upper() == "ADMIN" and case_in.client_id is not None:
        client_id = case_in.client_id
    return case_service.create_case(db, case_in, client_id=client_id)

@router.get("/", response_model=List[CaseOut])
def list_cases(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    role = current_user.role.upper()
    
    if role == "ADMIN":
        # Admin sees everything
        return case_repo.get_multi(db)
        
    elif role == "CLIENT":
        # Clients see only their own cases
        return db.query(Case).filter(Case.client_id == current_user.id).all()
        
    elif role == "JUDGE":
        # Judges see only cases assigned to them
        return db.query(Case).filter(Case.assigned_judge_id == current_user.id).all()
        
    elif role == "LAWYER":
        # Lawyers see cases assigned to them via CaseAssignment
        return db.query(Case).join(CaseAssignment).filter(CaseAssignment.lawyer_id == current_user.id).all()
        
    return []

@router.get("/{id}", response_model=CaseOut)
def read_case(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    case = case_repo.get(db, id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
        
    # Access enforcement
    role = current_user.role.upper()
    if role == "ADMIN":
        pass
    elif role == "CLIENT" and case.client_id == current_user.id:
        pass
    elif role == "JUDGE" and case.assigned_judge_id == current_user.id:
        pass
    elif role == "LAWYER":
        is_assigned = db.query(CaseAssignment).filter(
            CaseAssignment.case_id == case.id,
            CaseAssignment.lawyer_id == current_user.id
        ).first()
        if is_assigned:
            pass
        else:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    else:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        
    return case

@router.put("/{id}", response_model=CaseOut)
def update_case(
    id: int,
    case_in: CaseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN", "LAWYER", "JUDGE"]))
):
    case = case_repo.get(db, id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
        
    # If lawyer updates, verify they are assigned
    if current_user.role.upper() == "LAWYER":
        is_assigned = db.query(CaseAssignment).filter(
            CaseAssignment.case_id == case.id,
            CaseAssignment.lawyer_id == current_user.id
        ).first()
        if not is_assigned:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
            
    # If judge updates, verify they are assigned and only updating status
    elif current_user.role.upper() == "JUDGE":
        if case.assigned_judge_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        update_data = case_in.dict(exclude_unset=True)
        if any(k != "status" for k in update_data.keys()):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Judges are only authorized to update the case status."
            )
            
    updated = case_repo.update(db, db_obj=case, obj_in=case_in)
    return updated

@router.post("/{id}/assign-judge", response_model=CaseOut)
def assign_judge(
    id: int,
    judge_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN"]))
):
    return case_service.assign_judge(db, case_id=id, judge_id=judge_id, admin_id=current_user.id)

@router.post("/{id}/assign-lawyers", response_model=CaseOut)
def assign_lawyers(
    id: int,
    assignment_in: CaseAssignLawyers,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN"]))
):
    return case_service.assign_lawyers(
        db, case_id=id, lawyer_ids=assignment_in.lawyer_ids, admin_id=current_user.id
    )
