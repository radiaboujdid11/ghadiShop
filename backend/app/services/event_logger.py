from sqlalchemy.orm import Session
from app.models.event import Event, EventType


def log_event(
    db: Session,
    event_type: EventType,
    user_id: int | None = None,
    product_id: int | None = None,
    session_id: str | None = None,
    metadata: dict | None = None,
) -> None:
    event = Event(
        user_id=user_id,
        session_id=session_id,
        event_type=event_type,
        product_id=product_id,
        metadata_=metadata,
    )
    db.add(event)
    db.commit()
