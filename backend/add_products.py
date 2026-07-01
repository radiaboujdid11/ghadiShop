"""
Product import script — edit MY_PRODUCTS below, then run:
    python add_products.py

Each product needs:
  - name       : display name
  - slug       : URL-safe unique id (no spaces, use hyphens)
  - description: short description
  - price      : float (e.g. 29.99)
  - category   : category slug (must exist in DB — see CATEGORIES below)
  - tags       : list of strings for smart search/suggestions
  - stock      : integer
  - image_url  : image URL (Unsplash link, your own CDN, etc.) — or "" for none

Run `python seed.py` first if categories don't exist yet.
"""
import os
from dotenv import load_dotenv
load_dotenv()

# ─── YOUR PRODUCTS — edit this list ──────────────────────────────────────────
MY_PRODUCTS = [
    # {
    #     "name": "My Product",
    #     "slug": "my-product",
    #     "description": "A great product.",
    #     "price": 29.99,
    #     "category": "electronics",   # must match a category slug in your DB
    #     "tags": ["tag1", "tag2"],
    #     "stock": 100,
    #     "image_url": "https://images.unsplash.com/photo-...?w=400",
    # },
]

# ─── CATEGORIES — create any new ones here ───────────────────────────────────
# These will be created if they don't already exist.
MY_CATEGORIES = [
    # {"name": "My Category", "slug": "my-category", "description": "..."},
]
# ─────────────────────────────────────────────────────────────────────────────

from app.database import SessionLocal
from app.models import Category, Product

db = SessionLocal()

# Create categories
cat_map = {}
for c in MY_CATEGORIES:
    existing = db.query(Category).filter_by(slug=c["slug"]).first()
    if not existing:
        existing = Category(name=c["name"], slug=c["slug"], description=c.get("description"))
        db.add(existing)
        db.flush()
        print(f"  Created category: {c['name']}")
    cat_map[c["slug"]] = existing

# Also load already existing categories
for cat in db.query(Category).all():
    cat_map[cat.slug] = cat

# Import products
added = 0
skipped = 0
for p in MY_PRODUCTS:
    if db.query(Product).filter_by(slug=p["slug"]).first():
        print(f"  SKIP (already exists): {p['name']}")
        skipped += 1
        continue

    cat = cat_map.get(p.get("category", ""))
    product = Product(
        name=p["name"],
        slug=p["slug"],
        description=p.get("description", ""),
        price=float(p["price"]),
        category_id=cat.id if cat else None,
        tags=p.get("tags", []),
        stock=int(p.get("stock", 0)),
        image_url=p.get("image_url") or None,
        is_active=True,
    )
    db.add(product)
    added += 1
    print(f"  Added: {p['name']}  (${p['price']})")

db.commit()
db.close()
print(f"\nDone — {added} added, {skipped} skipped.")
