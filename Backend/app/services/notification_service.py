import asyncio
from sqlalchemy.orm import Session
from app.repositories import notification_repo
from app.models.notification import Notification
from app.core.websocket import ws_manager

class NotificationService:
    def create_notification(self, db: Session, user_id: int, title: str, message: str) -> Notification:
        notification = Notification(
            user_id=user_id,
            title=title,
            message=message,
            is_read=False
        )
        created = notification_repo.create(db, obj_in=notification)
        
        # Spawn async task to push WebSocket notification if loop is running
        try:
            loop = asyncio.get_running_loop()
            if loop.is_running():
                loop.create_task(
                    ws_manager.send_notification(
                        user_id=user_id,
                        title=title,
                        content=message,
                        category="info"
                    )
                )
        except RuntimeError:
            # No running event loop (e.g. running in testing context or startup bootstrap)
            pass
            
        return created

notification_service = NotificationService()
