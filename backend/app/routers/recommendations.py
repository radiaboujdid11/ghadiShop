from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.product import ProductOut
from app.services.recommender import get_homepage_recommendations
from app.core.security import get_current_user

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get("/homepage", response_model=list[ProductOut])
def homepage_recommendations(db: Session = Depends(get_db)):
    return get_homepage_recommendations(None, db)


@router.get("/homepage/me", response_model=list[ProductOut])
def personalized_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_homepage_recommendations(current_user, db)
