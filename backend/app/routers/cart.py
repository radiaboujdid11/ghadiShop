from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database import get_db
from app.models.cart import CartItem
from app.models.product import Product
from app.models.user import User
from app.models.event import EventType
from app.schemas.cart import CartOut, CartItemOut, AddToCartRequest, UpdateCartRequest
from app.services.event_logger import log_event
from app.core.security import get_current_user

router = APIRouter(prefix="/cart", tags=["cart"])


def _build_cart_out(items: list[CartItem]) -> CartOut:
    total = sum(float(item.product.price) * item.quantity for item in items)
    return CartOut(items=[CartItemOut.model_validate(i) for i in items], total=round(total, 2))


@router.get("", response_model=CartOut)
def get_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.scalars(
        select(CartItem).where(CartItem.user_id == current_user.id)
    ).all()
    return _build_cart_out(list(items))


@router.post("", response_model=CartOut)
def add_to_cart(
    body: AddToCartRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.get(Product, body.product_id)
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.stock < body.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock")

    existing = db.scalar(
        select(CartItem).where(
            CartItem.user_id == current_user.id,
            CartItem.product_id == body.product_id,
        )
    )
    if existing:
        existing.quantity += body.quantity
    else:
        db.add(CartItem(user_id=current_user.id, product_id=body.product_id, quantity=body.quantity))
    db.commit()

    log_event(db, EventType.add_to_cart, user_id=current_user.id, product_id=body.product_id)

    items = db.scalars(select(CartItem).where(CartItem.user_id == current_user.id)).all()
    return _build_cart_out(list(items))


@router.patch("/{item_id}", response_model=CartOut)
def update_cart_item(
    item_id: int,
    body: UpdateCartRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.scalar(
        select(CartItem).where(CartItem.id == item_id, CartItem.user_id == current_user.id)
    )
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if body.quantity <= 0:
        db.delete(item)
    else:
        item.quantity = body.quantity
    db.commit()

    items = db.scalars(select(CartItem).where(CartItem.user_id == current_user.id)).all()
    return _build_cart_out(list(items))


@router.delete("/{item_id}", response_model=CartOut)
def remove_cart_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.scalar(
        select(CartItem).where(CartItem.id == item_id, CartItem.user_id == current_user.id)
    )
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    log_event(db, EventType.remove_from_cart, user_id=current_user.id, product_id=item.product_id)
    db.delete(item)
    db.commit()

    items = db.scalars(select(CartItem).where(CartItem.user_id == current_user.id)).all()
    return _build_cart_out(list(items))
