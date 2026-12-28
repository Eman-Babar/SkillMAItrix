import re

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.schemas import LoginRequest, OrganizationRegistration, TokenResponse
from app.core.security import create_access_token, hash_password, verify_password
from app.core.dependencies import get_current_user, require_roles
from app.db.session import get_db
from app.models.core import Organization, User, UserRole, UserStatus


router = APIRouter(prefix="/auth", tags=["authentication"])


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    if not slug:
        raise HTTPException(status_code=422, detail="Organization name must contain letters or numbers")
    return slug


@router.post("/register-organization", status_code=status.HTTP_201_CREATED)
def register_organization(payload: OrganizationRegistration, db: Session = Depends(get_db)):
    slug = slugify(payload.organization_name)
    if db.scalar(select(Organization).where(Organization.slug == slug)):
        raise HTTPException(status_code=409, detail="Organization slug already exists")

    organization = Organization(name=payload.organization_name, slug=slug)
    db.add(organization)
    db.flush()

    admin = User(
        organization_id=organization.id,
        full_name=payload.full_name,
        email=str(payload.email).lower(),
        password_hash=hash_password(payload.password),
        role=UserRole.ORGANIZATION_ADMIN,
        status=UserStatus.ACTIVE,
        email_verified=False,
    )
    db.add(admin)
    db.commit()

    token = create_access_token(str(admin.id), str(organization.id), admin.role.value)
    return {
        "access_token": token,
        "token_type": "bearer",
        "organization": {"id": str(organization.id), "name": organization.name, "slug": organization.slug},
        "user": {
            "id": str(admin.id),
            "full_name": admin.full_name,
            "email": admin.email,
            "role": admin.role.value,
        },
    }


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == str(payload.email).lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if user.status != UserStatus.ACTIVE:
        raise HTTPException(status_code=403, detail="Account is inactive")

    token = create_access_token(str(user.id), str(user.organization_id), user.role.value)
    return TokenResponse(access_token=token)


@router.get("/me")
def me(current_user: User = Depends(get_current_user)):
    return {
        "id": str(current_user.id),
        "organization_id": str(current_user.organization_id),
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role.value,
        "status": current_user.status.value,
        "email_verified": current_user.email_verified,
    }


@router.get("/admin-check")
def admin_check(current_user: User = Depends(require_roles(UserRole.ORGANIZATION_ADMIN))):
    return {"allowed": True, "role": current_user.role.value}
