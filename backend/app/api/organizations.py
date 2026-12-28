import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.schemas import EmployeeCreate, EmployeeUpdate, TeamCreate, TeamUpdate
from app.core.dependencies import require_roles
from app.core.security import hash_password
from app.db.session import get_db
from app.models.core import Organization, Team, TeamMembership, User, UserRole, UserStatus


router = APIRouter(prefix="/organizations", tags=["organizations"])
MANAGEMENT_ROLES = (UserRole.ORGANIZATION_ADMIN, UserRole.TEAM_MANAGER)


def tenant_id(current_user: User) -> uuid.UUID:
    return current_user.organization_id


@router.get("/me")
def current_organization(
    current_user: User = Depends(require_roles(*MANAGEMENT_ROLES)),
    db: Session = Depends(get_db),
):
    organization = db.get(Organization, tenant_id(current_user))
    if organization is None:
        raise HTTPException(status_code=404, detail="Organization not found")
    return {"id": str(organization.id), "name": organization.name, "slug": organization.slug, "is_active": organization.is_active}


@router.get("/teams")
def list_teams(
    current_user: User = Depends(require_roles(*MANAGEMENT_ROLES)),
    db: Session = Depends(get_db),
):
    teams = db.scalars(select(Team).where(Team.organization_id == tenant_id(current_user)).order_by(Team.name)).all()
    return [{"id": str(team.id), "name": team.name, "is_active": team.is_active} for team in teams]


@router.post("/teams", status_code=status.HTTP_201_CREATED)
def create_team(
    payload: TeamCreate,
    current_user: User = Depends(require_roles(UserRole.ORGANIZATION_ADMIN)),
    db: Session = Depends(get_db),
):
    if db.scalar(select(Team).where(Team.organization_id == tenant_id(current_user), Team.name == payload.name)):
        raise HTTPException(status_code=409, detail="Team already exists")
    team = Team(organization_id=tenant_id(current_user), name=payload.name)
    db.add(team)
    db.commit()
    db.refresh(team)
    return {"id": str(team.id), "name": team.name, "is_active": team.is_active}


@router.patch("/teams/{team_id}")
def update_team(
    team_id: uuid.UUID,
    payload: TeamUpdate,
    current_user: User = Depends(require_roles(UserRole.ORGANIZATION_ADMIN)),
    db: Session = Depends(get_db),
):
    team = db.scalar(select(Team).where(Team.id == team_id, Team.organization_id == tenant_id(current_user)))
    if team is None:
        raise HTTPException(status_code=404, detail="Team not found")
    if payload.name is not None:
        duplicate = db.scalar(
            select(Team).where(
                Team.organization_id == tenant_id(current_user),
                Team.name == payload.name,
                Team.id != team_id,
            )
        )
        if duplicate:
            raise HTTPException(status_code=409, detail="Team already exists")
        team.name = payload.name
    if payload.is_active is not None:
        team.is_active = payload.is_active
    db.commit()
    db.refresh(team)
    return {"id": str(team.id), "name": team.name, "is_active": team.is_active}


@router.get("/employees")
def list_employees(
    current_user: User = Depends(require_roles(*MANAGEMENT_ROLES)),
    db: Session = Depends(get_db),
):
    users = db.scalars(
        select(User).where(User.organization_id == tenant_id(current_user)).order_by(User.full_name)
    ).all()
    return [
        {
            "id": str(user.id),
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role.value,
            "status": user.status.value,
            "job_title": user.job_title,
            "department": user.department,
        }
        for user in users
    ]


@router.post("/employees", status_code=status.HTTP_201_CREATED)
def create_employee(
    payload: EmployeeCreate,
    current_user: User = Depends(require_roles(UserRole.ORGANIZATION_ADMIN)),
    db: Session = Depends(get_db),
):
    email = str(payload.email).lower()
    if db.scalar(
        select(User).where(User.organization_id == tenant_id(current_user), User.email == email)
    ):
        raise HTTPException(status_code=409, detail="Employee email already exists")

    team = None
    if payload.team_id:
        team = db.scalar(
            select(Team).where(Team.id == uuid.UUID(payload.team_id), Team.organization_id == tenant_id(current_user))
        )
        if team is None:
            raise HTTPException(status_code=404, detail="Team not found")

    user = User(
        organization_id=tenant_id(current_user),
        full_name=payload.full_name,
        email=email,
        password_hash=hash_password(payload.password),
        role=UserRole(payload.role),
        status=UserStatus.ACTIVE,
        job_title=payload.job_title,
        department=payload.department,
        email_verified=False,
    )
    db.add(user)
    db.flush()
    if team:
        db.add(TeamMembership(team_id=team.id, user_id=user.id, is_manager=payload.is_team_manager))
    db.commit()
    db.refresh(user)
    return {
        "id": str(user.id),
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role.value,
        "status": user.status.value,
    }


@router.patch("/employees/{employee_id}")
def update_employee(
    employee_id: uuid.UUID,
    payload: EmployeeUpdate,
    current_user: User = Depends(require_roles(UserRole.ORGANIZATION_ADMIN)),
    db: Session = Depends(get_db),
):
    employee = db.scalar(
        select(User).where(User.id == employee_id, User.organization_id == tenant_id(current_user))
    )
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    if payload.full_name is not None:
        employee.full_name = payload.full_name
    if payload.job_title is not None:
        employee.job_title = payload.job_title
    if payload.department is not None:
        employee.department = payload.department
    if payload.status is not None:
        employee.status = UserStatus(payload.status)
    db.commit()
    db.refresh(employee)
    return {
        "id": str(employee.id),
        "full_name": employee.full_name,
        "email": employee.email,
        "role": employee.role.value,
        "status": employee.status.value,
    }
