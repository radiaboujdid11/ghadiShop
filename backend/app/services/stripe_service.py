import stripe
from app.config import settings

stripe.api_key = settings.stripe_secret_key


def create_payment_intent(amount_cents: int, order_id: int) -> stripe.PaymentIntent:
    return stripe.PaymentIntent.create(
        amount=amount_cents,
        currency="usd",
        automatic_payment_methods={"enabled": True},
        metadata={"order_id": str(order_id)},
    )
