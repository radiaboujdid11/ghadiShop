"""
Run: python seed.py          — seeds admin + categories + demo products
Run: python seed.py --clean  — seeds only admin + categories (no demo products)
"""
import sys
from dotenv import load_dotenv
load_dotenv()

DEMO_PRODUCTS = "--clean" not in sys.argv

from app.database import SessionLocal
from app.models import Category, Product, User
from app.services.auth_service import hash_password

db = SessionLocal()

# Categories
cats = {}
for name, slug, desc in [
    ("Electronics", "electronics", "Phones, laptops, accessories"),
    ("Clothing", "clothing", "Men & women fashion"),
    ("Books", "books", "Novels, textbooks, comics"),
    ("Home & Garden", "home-garden", "Furniture, decor, plants"),
    ("Sports", "sports", "Gym, outdoor, fitness gear"),
]:
    cat = db.query(Category).filter_by(slug=slug).first()
    if not cat:
        cat = Category(name=name, slug=slug, description=desc)
        db.add(cat)
        db.flush()
    cats[slug] = cat

# Products
products_data = [
    ("Wireless Headphones", "wireless-headphones", "Premium sound, 30h battery", 89.99, "electronics", ["audio","wireless"], 50, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"),
    ("Mechanical Keyboard", "mechanical-keyboard", "RGB backlight, tactile switches", 129.99, "electronics", ["keyboard","gaming"], 30, "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400"),
    ("USB-C Hub 7-in-1", "usb-c-hub", "4K HDMI, PD charging, SD card", 39.99, "electronics", ["accessories","usb-c"], 80, "https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=400"),
    ("Classic White T-Shirt", "classic-white-tshirt", "100% organic cotton, unisex", 19.99, "clothing", ["basics","cotton"], 200, "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400"),
    ("Slim Fit Jeans", "slim-fit-jeans", "Stretch denim, dark wash", 49.99, "clothing", ["denim","casual"], 120, "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400"),
    ("Running Jacket", "running-jacket", "Lightweight, wind-resistant", 79.99, "clothing", ["outdoor","sports"], 60, "https://images.unsplash.com/photo-1543087903-1ac2364a7f72?w=400"),
    ("Atomic Habits", "atomic-habits", "James Clear — build good habits", 14.99, "books", ["self-help","productivity"], 150, "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400"),
    ("Dune (Paperback)", "dune-paperback", "Frank Herbert sci-fi epic", 12.99, "books", ["sci-fi","fiction"], 100, "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400"),
    ("Yoga Mat Pro", "yoga-mat-pro", "6mm thick, non-slip surface", 34.99, "sports", ["yoga","fitness"], 75, "https://images.unsplash.com/photo-1601925228009-60a2c78c4d0e?w=400"),
    ("Resistance Bands Set", "resistance-bands-set", "5 levels, incl. handles & door anchor", 24.99, "sports", ["fitness","home-gym"], 90, "https://images.unsplash.com/photo-1598289431406-b57c1d97e80f?w=400"),
    ("Ceramic Plant Pot", "ceramic-plant-pot", "Minimalist white, 15cm", 18.99, "home-garden", ["decor","plants"], 60, "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400"),
    ("Desk Lamp LED", "desk-lamp-led", "3 colour temps, USB-A charging port", 44.99, "home-garden", ["lighting","desk"], 45, "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400"),
]

if DEMO_PRODUCTS:
    for name, slug, desc, price, cat_slug, tags, stock, img in products_data:
        if not db.query(Product).filter_by(slug=slug).first():
            db.add(Product(
                name=name, slug=slug, description=desc, price=price,
                category_id=cats[cat_slug].id, tags=tags, stock=stock,
                image_url=img, is_active=True,
            ))
else:
    print("  Skipping demo products (--clean mode)")

# Admin user
if not db.query(User).filter_by(email="admin@ghadishop.dev").first():
    db.add(User(
        email="admin@ghadishop.dev",
        hashed_password=hash_password("Admin1234!"),
        full_name="Admin",
        is_verified=True,
        is_admin=True,
    ))

db.commit()
db.close()
print("✓ Database seeded successfully!")
print("  Admin login: admin@ghadishop.dev / Admin1234!")
