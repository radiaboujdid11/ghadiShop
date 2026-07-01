import logging
import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database import get_db
from app.models.cart import CartItem
from app.models.order import Order, OrderItem, OrderStatus
from app.models.payment import Payment
from app.models.product import Product
from app.models.user import User
from app.models.event import EventType
from app.schemas.order import CreatePaymentIntentResponse
from app.services.stripe_service import create_payment_intent
from app.services.event_logger import log_event
from app.core.security import get_current_verified_user
from app.config import settings

router = APIRouter(prefix="/checkout", tags=["checkout"])
logger = logging.getLogger(__name__)


@router.post("/create-payment-intent", response_model=CreatePaymentIntentResponse)
def create_intent(
    current_user: User = Depends(get_current_verified_user),
    db: Session = Depends(get_db),
):
    cart_items = db.scalars(
        select(CartItem).where(CartItem.user_id == current_user.id)
    ).all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total = sum(float(item.product.price) * item.quantity for item in cart_items)
    amount_cents = int(round(total * 100))

    # Create order in pending state
    order = Order(user_id=current_user.id, status=OrderStatus.pending, total_amount=round(total, 2))
    db.add(order)
    db.commit()
    db.refresh(order)

    intent = create_payment_intent(amount_cents, order.id)

    payment = Payment(
        order_id=order.id,
        stripe_payment_intent_id=intent.id,
        amount=round(total, 2),
        currency="usd",
        status="requires_payment",
    )
    db.add(payment)
    db.commit()

    return CreatePaymentIntentResponse(
        client_secret=intent.client_secret,
        order_id=order.id,
        amount=round(total, 2),
    )


@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")
    try:
        event = stripe.Webhook.construct_event(payload, sig, settings.stripe_webhook_secret)
    except (ValueError, stripe.error.SignatureVerificationError):
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    if event["type"] == "payment_intent.succeeded":
        pi = event["data"]["object"]
        order_id = int(pi["metadata"].get("order_id", 0))
        _handle_payment_success(order_id, pi["id"], db)

    elif event["type"] == "payment_intent.payment_failed":
        pi = event["data"]["object"]
        order_id = int(pi["metadata"].get("order_id", 0))
        _handle_payment_failure(order_id, pi["id"], db)

    return {"received": True}


def _handle_payment_success(order_id: int, pi_id: str, db: Session) -> None:
    order = db.get(Order, order_id)
    payment = db.scalar(select(Payment).where(Payment.stripe_payment_intent_id == pi_id))
    if not order or not payment:
        logger.error("Webhook: order/payment not found for pi=%s", pi_id)
        return

    order.status = OrderStatus.paid
    payment.status = "succeeded"

    # Snapshot cart → order_items, then clear cart
    cart_items = db.scalars(select(CartItem).where(CartItem.user_id == order.user_id)).all()
    for ci in cart_items:
        db.add(OrderItem(
            order_id=order.id,
            product_id=ci.product_id,
            quantity=ci.quantity,
            unit_price=float(ci.product.price),
        ))
        log_event(db, EventType.purchase, user_id=order.user_id, product_id=ci.product_id)
        # Decrement stock
        product = db.get(Product, ci.product_id)
        if product:
            product.stock = max(0, product.stock - ci.quantity)
        db.delete(ci)

    db.commit()


def _handle_payment_failure(order_id: int, pi_id: str, db: Session) -> None:
    order = db.get(Order, order_id)
    payment = db.scalar(select(Payment).where(Payment.stripe_payment_intent_id == pi_id))
    if order:
        order.status = OrderStatus.failed
    if payment:
        payment.status = "failed"
    db.commit()
