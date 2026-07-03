from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import List
from app.repositories import case_repo, assignment_repo, activity_repo, user_repo
from app.models.case import Case
from app.models.case_assignment import CaseAssignment
from app.services.notification_service import notification_service

class CaseService:
    def create_case(self, db: Session, case_in, client_id: int) -> Case:
        # Create case
        db_case = Case(
            title=case_in.title,
            description=case_in.description,
            case_type=case_in.case_type,
            priority=case_in.priority,
            status="SUBMITTED",
            client_id=client_id
        )
        created = case_repo.create(db, obj_in=db_case)
        
        # Log action
        log = activity_repo.model(
            user_id=client_id,
            action="CASE_CREATE",
            description=f"Client filed case #{created.id}: {created.title}."
        )
        activity_repo.create(db, obj_in=log)
        
        # Notify Admins (can search for admins or log generic system notification)
        # For simplicity, log system notification or notify the client
        notification_service.create_notification(
            db, 
            user_id=client_id, 
            title="Case Filed Successfully", 
            message=f"Your case '{created.title}' has been filed and is awaiting admin review."
        )
        
        return created

    def assign_judge(self, db: Session, case_id: int, judge_id: int, admin_id: int) -> Case:
        case = case_repo.get(db, case_id)
        if not case:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
            
        judge = user_repo.get(db, judge_id)
        if not judge or judge.role != "JUDGE":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Assigned user must be a JUDGE")
            
        case.assigned_judge_id = judge_id
        case.status = "ACTIVE"  # Case becomes active when judge or lawyer is assigned
        db.add(case)
        db.commit()
        db.refresh(case)
        
        # Log action
        log = activity_repo.model(
            user_id=admin_id,
            action="CASE_ASSIGN_JUDGE",
            description=f"Admin assigned Judge {judge.full_name} to Case #{case.id}."
        )
        activity_repo.create(db, obj_in=log)
        
        # Notifications
        notification_service.create_notification(
            db,
            user_id=judge_id,
            title="New Case Assignment",
            message=f"You have been assigned to Case #{case.id}: {case.title}."
        )
        notification_service.create_notification(
            db,
            user_id=case.client_id,
            title="Judge Assigned",
            message=f"Hon. Judge {judge.full_name} has been assigned to your case: '{case.title}'."
        )
        
        return case

    def assign_lawyers(self, db: Session, case_id: int, lawyer_ids: List[int], admin_id: int) -> Case:
        case = case_repo.get(db, case_id)
        if not case:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
            
        # Clear existing assignments first (or append)
        # We will append/set the list
        db.query(CaseAssignment).filter(CaseAssignment.case_id == case_id).delete()
        
        assigned_names = []
        for l_id in lawyer_ids:
            lawyer = user_repo.get(db, l_id)
            if not lawyer or lawyer.role != "LAWYER":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"User ID {l_id} is not a valid LAWYER"
                )
                
            assignment = CaseAssignment(
                case_id=case_id,
                lawyer_id=l_id,
                assigned_by_id=admin_id
            )
            assignment_repo.create(db, obj_in=assignment)
            assigned_names.append(lawyer.full_name)
            
            # Notify lawyer
            notification_service.create_notification(
                db,
                user_id=l_id,
                title="New Case Assignment",
                message=f"You have been assigned to Case #{case.id}: {case.title}."
            )
            
        if lawyer_ids:
            case.status = "ACTIVE"
            db.add(case)
            db.commit()
            db.refresh(case)
            
        # Log action
        log = activity_repo.model(
            user_id=admin_id,
            action="CASE_ASSIGN_LAWYER",
            description=f"Admin assigned Lawyers {', '.join(assigned_names)} to Case #{case.id}."
        )
        activity_repo.create(db, obj_in=log)
        
        # Notify client
        notification_service.create_notification(
            db,
            user_id=case.client_id,
            title="Legal Team Assigned",
            message=f"Lawyers {', '.join(assigned_names)} have been assigned to lead your case: '{case.title}'."
        )
        
        return case

case_service = CaseService()
