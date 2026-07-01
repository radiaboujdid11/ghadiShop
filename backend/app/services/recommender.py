from sqlalchemy.orm import Session
from sqlalchemy import func, select
from app.models.product import Product
from app.models.event import Event, EventType
from app.models.user import User


def _score_candidate(candidate: Product, anchor: Product) -> float:
    score = 0.0
    if candidate.category_id and candidate.category_id == anchor.category_id:
        score += 3
    anchor_tags = set(anchor.tags or [])
    candidate_tags = set(candidate.tags or [])
    score += len(anchor_tags & candidate_tags)
    if anchor.price and candidate.price:
        ratio = float(candidate.price) / float(anchor.price)
        if 0.7 <= ratio <= 1.3:
            score += 2
    return score


def get_related_products(product_id: int, db: Session, limit: int = 4) -> list[Product]:
    anchor = db.get(Product, product_id)
    if not anchor:
        return []

    candidates = db.scalars(
        select(Product).where(
            Product.id != product_id,
            Product.is_active.is_(True),
            Product.stock > 0,
        )
    ).all()

    scored = sorted(candidates, key=lambda p: _score_candidate(p, anchor), reverse=True)
    return scored[:limit]


def get_homepage_recommendations(user: User | None, db: Session, limit: int = 8) -> list[Product]:
    if user:
        # Get product_ids the user recently interacted with
        recent_product_ids = db.scalars(
            select(Event.product_id)
            .where(Event.user_id == user.id, Event.product_id.isnot(None))
            .order_by(Event.created_at.desc())
            .limit(10)
        ).all()

        if recent_product_ids:
            # Find categories of recently viewed products
            viewed_products = db.scalars(
                select(Product).where(Product.id.in_(recent_product_ids))
            ).all()
            category_ids = {p.category_id for p in viewed_products if p.category_id}

            if category_ids:
                results = db.scalars(
                    select(Product)
                    .where(
                        Product.is_active.is_(True),
                        Product.stock > 0,
                        Product.id.not_in(recent_product_ids),
                        Product.category_id.in_(category_ids),
                    )
                    .order_by(Product.popularity_score.desc())
                    .limit(limit)
                ).all()
                if results:
                    return list(results)

    # Cold-start fallback: popularity ranking
    return list(db.scalars(
        select(Product)
        .where(Product.is_active.is_(True), Product.stock > 0)
        .order_by(Product.popularity_score.desc())
        .limit(limit)
    ).all())


def refresh_popularity_scores(db: Session) -> None:
    """Call periodically (e.g. daily cron) to recompute popularity_score from events."""
    rows = db.execute(
        select(Event.product_id, func.count().label("cnt"))
        .where(
            Event.product_id.isnot(None),
            Event.event_type.in_([EventType.view, EventType.purchase, EventType.add_to_cart]),
        )
        .group_by(Event.product_id)
    ).all()

    scores = {row.product_id: row.cnt for row in rows}
    for product_id, score in scores.items():
        db.execute(
            Product.__table__.update()
            .where(Product.id == product_id)
            .values(popularity_score=float(score))
        )
    db.commit()
