from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.api.dependencies.auth import get_current_user
from app.schemas.notification import NotificationOut, DemoRequestIn, AdminQueryIn
from app.models.user import User
from app.models.notification import Notification
from app.repositories import notification_repo
from app.services.notification_service import notification_service

router = APIRouter()

@router.get("/", response_model=List[NotificationOut])
def get_user_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notifications = db.query(Notification).filter(
        Notification.user_id == current_user.id
    ).order_by(Notification.created_at.desc()).all()
    return notifications

@router.put("/{id}/read", response_model=NotificationOut)
def mark_notification_read(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notification = notification_repo.get(db, id)
    if not notification or notification.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")
        
    notification.is_read = True
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification

@router.post("/public/demo-request", status_code=status.HTTP_201_CREATED)
def create_demo_request(
    demo_in: DemoRequestIn,
    db: Session = Depends(get_db)
):
    admins = db.query(User).filter(User.role == "ADMIN").all()
    
    if demo_in.source == "BOOK_DEMO":
        title = f"[Demo Request] Request from {demo_in.email} (Book a Demo)"
    else:
        title = f"[Demo Request] New signup from {demo_in.email}"
        
    message_parts = []
    if demo_in.full_name:
        message_parts.append(f"Name: {demo_in.full_name}")
    if demo_in.message:
        message_parts.append(f"Message: {demo_in.message}")
    message = " | ".join(message_parts) if message_parts else "No details provided."
    
    for admin in admins:
        notification_service.create_notification(
            db,
            user_id=admin.id,
            title=title,
            message=message
        )
    return {"message": "Demo request processed successfully"}

@router.post("/admin-query", status_code=status.HTTP_201_CREATED)
def create_admin_query(
    query_in: AdminQueryIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    admins = db.query(User).filter(User.role == "ADMIN").all()
    
    title = f"[Staff Query] Query from {current_user.full_name} ({current_user.role})"
    message = f"Subject: {query_in.title}\n\n{query_in.message}"
    
    for admin in admins:
        notification_service.create_notification(
            db,
            user_id=admin.id,
            title=title,
            message=message
        )
    return {"message": "Query submitted successfully"}

