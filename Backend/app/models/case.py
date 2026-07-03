from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Case(Base):
    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    case_type = Column(String, nullable=False)  # Civil, Corporate, Criminal, Probate, Family, etc.
    status = Column(String, nullable=False, default="SUBMITTED")  # DRAFT, SUBMITTED, ACTIVE, HEARING, RESOLVED, CLOSED
    priority = Column(String, nullable=False, default="MEDIUM")  # LOW, MEDIUM, HIGH, URGENT
    
    client_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    assigned_judge_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    client = relationship("User", foreign_keys=[client_id], backref="cases_filed")
    assigned_judge = relationship("User", foreign_keys=[assigned_judge_id], backref="cases_judged")
    lawyer_assignments = relationship("CaseAssignment", back_populates="case", cascade="all, delete-orphan")
    hearings = relationship("Hearing", back_populates="case", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="case", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="case", cascade="all, delete-orphan")
