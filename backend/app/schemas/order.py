from datetime import datetime
from pydantic import BaseModel
from app.models.order import OrderStatus


class OrderItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float

    model_config = {"from_attributes": True}


class OrderOut(BaseModel):
    id: int
    status: OrderStatus
    total_amount: float
    created_at: datetime
    items: list[OrderItemOut]

    model_config = {"from_attributes": True}


class CreatePaymentIntentResponse(BaseModel):
    client_secret: str
    order_id: int
    amount: float
