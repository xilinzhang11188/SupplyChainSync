"""Seed database with initial data"""
import uuid
from datetime import datetime
from app.database import SessionLocal, init_db
from app.models.user import User, UserRole
from app.models.inventory import InventoryItem, InventoryLog, Location, ItemType, LogAction
from app.models.forecast import SalesForecast, ForecastStatus
from app.utils.auth import get_password_hash


def seed_database():
    """Seed the database with initial data"""
    print("Initializing database...")
    init_db()
    
    db = SessionLocal()
    
    try:
        # Check if data already exists
        if db.query(User).first():
            print("Database already seeded. Skipping...")
            return
        
        print("Seeding users...")
        users = [
            User(
                id="u1",
                name="Maria Rodriguez",
                email="maria@supplysync.com",
                hashed_password=get_password_hash("password"),
                role=UserRole.ADMIN,
                avatar="https://i.pravatar.cc/150?u=maria"
            ),
            User(
                id="u2",
                name="Carlos Mendez",
                email="carlos@supplysync.com",
                hashed_password=get_password_hash("password"),
                role=UserRole.EDITOR,
                avatar="https://i.pravatar.cc/150?u=carlos"
            ),
            User(
                id="u3",
                name="Sarah Johnson",
                email="sarah@supplysync.com",
                hashed_password=get_password_hash("password"),
                role=UserRole.VIEWER,
                avatar="https://i.pravatar.cc/150?u=sarah"
            )
        ]
        db.add_all(users)
        
        print("Seeding inventory items...")
        inventory_items = [
            InventoryItem(
                id="i1",
                name="Titanium Screw Type A",
                location=Location.CHINA,
                type=ItemType.PART,
                quantity=5000,
                reorder_threshold=1000,
                unit_cost=0.50,
                last_updated=datetime.utcnow()
            ),
            InventoryItem(
                id="i2",
                name="Titanium Screw Type A",
                location=Location.MEXICO,
                type=ItemType.PART,
                quantity=200,
                reorder_threshold=500,
                unit_cost=0.55,
                last_updated=datetime.utcnow()
            ),
            InventoryItem(
                id="i3",
                name="Device Model X",
                location=Location.MEXICO,
                type=ItemType.PRODUCT,
                quantity=45,
                reorder_threshold=100,
                unit_cost=150.00,
                last_updated=datetime.utcnow()
            ),
            InventoryItem(
                id="i4",
                name="Device Model X",
                location=Location.US_DC,
                type=ItemType.PRODUCT,
                quantity=120,
                reorder_threshold=50,
                unit_cost=165.00,
                last_updated=datetime.utcnow()
            ),
            InventoryItem(
                id="i5",
                name="Device Model Y",
                location=Location.PRIVATE_STORAGE,
                type=ItemType.PRODUCT,
                quantity=15,
                reorder_threshold=10,
                unit_cost=120.00,
                last_updated=datetime.utcnow()
            ),
            InventoryItem(
                id="i6",
                name="Plastic Casing V2",
                location=Location.IN_TRANSIT,
                type=ItemType.PART,
                quantity=2000,
                reorder_threshold=0,
                unit_cost=2.50,
                notes="Expected arrival Nov 5 via Sea Freight",
                last_updated=datetime.utcnow()
            )
        ]
        db.add_all(inventory_items)
        
        print("Seeding inventory logs...")
        logs = [
            InventoryLog(
                id="l1",
                item_id="i2",
                item_name="Titanium Screw Type A",
                user_id="u2",
                user_name="Carlos Mendez",
                action=LogAction.UPDATE,
                previous_quantity=250,
                new_quantity=200,
                timestamp=datetime.utcnow(),
                note="Used for assembly of Batch #402"
            ),
            InventoryLog(
                id="l2",
                item_id="i3",
                item_name="Device Model X",
                user_id="u2",
                user_name="Carlos Mendez",
                action=LogAction.UPDATE,
                previous_quantity=0,
                new_quantity=45,
                timestamp=datetime.utcnow(),
                note="Completed assembly Batch #402"
            )
        ]
        db.add_all(logs)
        
        print("Seeding sales forecasts...")
        forecasts = [
            SalesForecast(
                id="f1",
                product_id="i3",
                product_name="Device Model X",
                period="2023-11",
                target_units=200,
                status=ForecastStatus.ACTIVE
            ),
            SalesForecast(
                id="f2",
                product_id="i5",
                product_name="Device Model Y",
                period="2023-11",
                target_units=50,
                status=ForecastStatus.ACTIVE
            )
        ]
        db.add_all(forecasts)
        
        db.commit()
        print("Database seeded successfully!")
        print("\nTest credentials:")
        print("  Admin: maria@supplysync.com / password")
        print("  Editor: carlos@supplysync.com / password")
        print("  Viewer: sarah@supplysync.com / password")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()