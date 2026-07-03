from app.repositories.base import BaseRepository
from app.models.user import User
from app.models.case import Case
from app.models.case_assignment import CaseAssignment
from app.models.hearing import Hearing
from app.models.document import Document
from app.models.note import Note
from app.models.notification import Notification
from app.models.ai_conversation import AIConversation
from app.models.activity_log import ActivityLog

class UserRepository(BaseRepository[User]):
    def get_by_email(self, db, email: str):
        return db.query(self.model).filter(self.model.email == email).first()

class CaseRepository(BaseRepository[Case]):
    pass

class CaseAssignmentRepository(BaseRepository[CaseAssignment]):
    pass

class HearingRepository(BaseRepository[Hearing]):
    pass

class DocumentRepository(BaseRepository[Document]):
    pass

class NoteRepository(BaseRepository[Note]):
    pass

class NotificationRepository(BaseRepository[Notification]):
    pass

class AIConversationRepository(BaseRepository[AIConversation]):
    pass

class ActivityLogRepository(BaseRepository[ActivityLog]):
    pass

user_repo = UserRepository(User)
case_repo = CaseRepository(Case)
assignment_repo = CaseAssignmentRepository(CaseAssignment)
hearing_repo = HearingRepository(Hearing)
document_repo = DocumentRepository(Document)
note_repo = NoteRepository(Note)
notification_repo = NotificationRepository(Notification)
ai_repo = AIConversationRepository(AIConversation)
activity_repo = ActivityLogRepository(ActivityLog)
