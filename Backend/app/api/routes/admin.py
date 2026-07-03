from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import socket
import re
import secrets
import string

from app.core.database import get_db
from app.api.dependencies.auth import RoleChecker
from app.schemas.admin import ActivityLogOut, SystemStatsOut, AdminCreateUserRequest, AdminCreateUserResponse
from app.schemas.user import UserBrief, UserOut
from app.models.user import User
from app.models.case import Case
from app.models.hearing import Hearing
from app.models.document import Document
from app.models.activity_log import ActivityLog
from app.repositories import user_repo, activity_repo

router = APIRouter()

# Restrict all endpoints in this router to ADMIN
admin_dependency = Depends(RoleChecker(["ADMIN"]))

@router.get("/stats", response_model=SystemStatsOut, dependencies=[admin_dependency])
def get_system_stats(db: Session = Depends(get_db)):
    users_count = db.query(User).count()
    cases_count = db.query(Case).count()
    hearings_count = db.query(Hearing).count()
    documents_count = db.query(Document).count()
    
    clients_count = db.query(User).filter(User.role == "CLIENT").count()
    lawyers_count = db.query(User).filter(User.role == "LAWYER").count()
    judges_count = db.query(User).filter(User.role == "JUDGE").count()
    admins_count = db.query(User).filter(User.role == "ADMIN").count()
    
    return SystemStatsOut(
        total_users=users_count,
        total_cases=cases_count,
        total_hearings=hearings_count,
        total_documents=documents_count,
        clients_count=clients_count,
        lawyers_count=lawyers_count,
        judges_count=judges_count,
        admins_count=admins_count
    )

@router.get("/audit-logs", response_model=List[ActivityLogOut], dependencies=[admin_dependency])
def get_audit_logs(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    logs = db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).offset(skip).limit(limit).all()
    return logs

@router.get("/users", response_model=List[UserBrief], dependencies=[admin_dependency])
def list_system_users(
    db: Session = Depends(get_db),
    role: Optional[str] = None
):
    query = db.query(User)
    if role:
        query = query.filter(User.role == role.upper())
    return query.all()

@router.put("/users/{id}/role", response_model=UserOut, dependencies=[admin_dependency])
def change_user_role(
    id: int,
    new_role: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(RoleChecker(["ADMIN"]))
):
    user = user_repo.get(db, id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    new_role_upper = new_role.upper()
    if new_role_upper not in ["ADMIN", "LAWYER", "JUDGE", "CLIENT"]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid role")
        
    # Max admin constraint check
    if new_role_upper == "ADMIN" and user.role != "ADMIN":
        active_admins = db.query(User).filter(User.role == "ADMIN", User.is_active == True).count()
        if active_admins >= 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Maximum of 2 active admin accounts allowed in the system."
            )
            
    old_role = user.role
    user.role = new_role_upper
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Log audit
    log = activity_repo.model(
        user_id=current_admin.id,
        action="CHANGE_USER_ROLE",
        description=f"Admin changed role of user #{user.id} ({user.full_name}) from {old_role} to {user.role}."
    )
    activity_repo.create(db, obj_in=log)
    
    return user

@router.post("/users", response_model=AdminCreateUserResponse, dependencies=[admin_dependency])
def admin_create_user(
    body: AdminCreateUserRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(RoleChecker(["ADMIN"]))
):
    # 1. Format validation
    email = body.email.strip().lower()
    if not re.match(r"[^@]+@[^@]+\.[^@]+", email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email syntax."
        )
        
    # 2. DNS resolution check (Ensures the domain resolves to real mail/web servers)
    domain = email.split("@")[-1]
    try:
        socket.gethostbyname(domain)
    except socket.gaierror:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"The email domain '{domain}' is invalid or does not have active DNS records. Please verify the email is correct."
        )
        
    # 3. Check if user already exists
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address is already registered."
        )
        
    role = body.role.upper()
    if role not in ["CLIENT", "LAWYER", "JUDGE", "ADMIN"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid role selected."
        )
        
    # Max admin account safeguard
    if role == "ADMIN":
        active_admins = db.query(User).filter(User.role == "ADMIN", User.is_active == True).count()
        if active_admins >= 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Maximum of 2 active admin accounts allowed in the system."
            )
            
    # 4. Generate secure random password
    from app.core.security import get_password_hash
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    while True:
        temp_password = "".join(secrets.choice(alphabet) for _ in range(12))
        if (any(c.islower() for c in temp_password)
                and any(c.isupper() for c in temp_password)
                and any(c.isdigit() for c in temp_password)
                and any(c in "!@#$%^&*" for c in temp_password)):
            break
            
    hashed_password = get_password_hash(temp_password)
    
    new_user = User(
        full_name=body.full_name,
        email=email,
        hashed_password=hashed_password,
        role=role,
        is_active=True
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Audit log (logs the creation and the temp password for internal review)
    log = activity_repo.model(
        user_id=current_admin.id,
        action="ADMIN_CREATE_USER",
        description=f"Admin created user #{new_user.id} ({new_user.full_name}) as {new_user.role}. Temporary Password: {temp_password}"
    )
    activity_repo.create(db, obj_in=log)
    
    return AdminCreateUserResponse(
        user=UserOut.model_validate(new_user),
        temporary_password=temp_password
    )

@router.put("/users/{id}/status", response_model=UserOut, dependencies=[admin_dependency])
def toggle_user_status(
    id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(RoleChecker(["ADMIN"]))
):
    user = user_repo.get(db, id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot suspend your own admin account."
        )
        
    user.is_active = not user.is_active
    db.add(user)
    db.commit()
    db.refresh(user)
    
    status_str = "ACTIVATED" if user.is_active else "SUSPENDED"
    # Log audit
    log = activity_repo.model(
        user_id=current_admin.id,
        action="TOGGLE_USER_STATUS",
        description=f"Admin {status_str.lower()} user #{user.id} ({user.full_name})."
    )
    activity_repo.create(db, obj_in=log)
    
    return user
