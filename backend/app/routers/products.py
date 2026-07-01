from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database import get_db
from app.models.product import Product
from app.models.event import EventType
from app.schemas.product import ProductOut
from app.services.recommender import get_related_products
from app.services.event_logger import log_event
from typing import Optional

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=list[ProductOut])
def list_products(
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: str = "popular",
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    q = select(Product).where(Product.is_active.is_(True))
    if search:
        q = q.where(Product.name.ilike(f"%{search}%"))
    if category_id:
        q = q.where(Product.category_id == category_id)
    if min_price is not None:
        q = q.where(Product.price >= min_price)
    if max_price is not None:
        q = q.where(Product.price <= max_price)
    if sort == "price_asc":
        q = q.order_by(Product.price.asc())
    elif sort == "price_desc":
        q = q.order_by(Product.price.desc())
    elif sort == "newest":
        q = q.order_by(Product.created_at.desc())
    else:
        q = q.order_by(Product.popularity_score.desc())

    q = q.offset((page - 1) * page_size).limit(page_size)
    return list(db.scalars(q).all())


@router.get("/{slug}", response_model=ProductOut)
def get_product(slug: str, db: Session = Depends(get_db)):
    product = db.scalar(select(Product).where(Product.slug == slug, Product.is_active.is_(True)))
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    log_event(db, EventType.view, product_id=product.id)
    return product


@router.get("/{product_id}/related", response_model=list[ProductOut])
def related_products(product_id: int, db: Session = Depends(get_db)):
    return get_related_products(product_id, db)
