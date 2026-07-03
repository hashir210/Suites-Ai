from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id", ondelete="CASCADE"), nullable=False)
    uploaded_by_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    document_type = Column(String, nullable=False)  # EVIDENCE, LEGAL_DOCUMENT, COURT_ORDER, VERDICT, etc.
    file_name = Column(String, nullable=False)
    file_url = Column(String, nullable=False)
    visibility = Column(String, nullable=False, default="PUBLIC_TO_CASE")  # PUBLIC_TO_CASE, LAWYERS_ONLY, JUDGE_ONLY, ADMIN_ONLY
    description = Column(Text, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    case = relationship("Case", back_populates="documents")
    uploaded_by = relationship("User", foreign_keys=[uploaded_by_id], backref="documents_uploaded")
