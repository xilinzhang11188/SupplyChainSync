"""
Seed script to populate the database with sample inventory data
"""
import sys
from pathlib import Path

# Add the parent directory to the path so we can import app modules
sys.path.insert(0, str(Path(__file__).parent))

from app.database import SessionLocal, init_db
from app.models.inventory import InventoryItem, Location, ItemType
from app.models.user import User, UserRole
from app.utils.auth import get_password_hash
import uuid

def seed_database():
    """Seed the database with sample data"""
    init_db()
    db = SessionLocal()
    
    try:
        # Check if we already have data
        existing_items = db.query(InventoryItem).count()
        if existing_items > 0:
            print(f"Database already has {existing_items} inventory items. Skipping seed.")
            return
        
        # Create sample users if they don't exist
        existing_users = db.query(User).count()
        if existing_users == 0:
            users = [
                User(
                    id=str(uuid.uuid4()),
                    name="Maria Rodriguez",
                    email="maria@supplysync.com",
                    role=UserRole.ADMIN,
                    hashed_password=get_password_hash("password")
                ),
                User(
                    id=str(uuid.uuid4()),
                    name="Carlos Mendez",
                    email="carlos@supplysync.com",
                    role=UserRole.EDITOR,
                    hashed_password=get_password_hash("password")
                ),
                User(
                    id=str(uuid.uuid4()),
                    name="Li Wei",
                    email="liwei@supplysync.com",
                    role=UserRole.LOCATION_EDITOR,
                    assigned_location="China",
                    hashed_password=get_password_hash("password")
                ),
                User(
                    id=str(uuid.uuid4()),
                    name="Ana Garcia",
                    email="ana@supplysync.com",
                    role=UserRole.LOCATION_EDITOR,
                    assigned_location="Mexico",
                    hashed_password=get_password_hash("password")
                ),
            ]
            for user in users:
                db.add(user)
            print(f"Created {len(users)} sample users")
        
        # Sample inventory items
        inventory_items = [
            # China
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Hydraulic Pump Model A",
                location=Location.CHINA,
                type=ItemType.PART,
                quantity=150,
                reorder_threshold=30,
                unit_cost=245.50,
                notes="High-pressure hydraulic pump for industrial use"
            ),
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Steel Bearing Set",
                location=Location.CHINA,
                type=ItemType.PART,
                quantity=500,
                reorder_threshold=100,
                unit_cost=12.75,
                notes="Precision steel bearings, various sizes"
            ),
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Electric Motor 5HP",
                location=Location.CHINA,
                type=ItemType.PRODUCT,
                quantity=75,
                reorder_threshold=15,
                unit_cost=389.99,
                notes="Industrial electric motor, 5 horsepower"
            ),
            
            # Mexico
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Conveyor Belt Section",
                location=Location.MEXICO,
                type=ItemType.PART,
                quantity=200,
                reorder_threshold=40,
                unit_cost=156.25,
                notes="Modular conveyor belt sections"
            ),
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Control Panel Assembly",
                location=Location.MEXICO,
                type=ItemType.PRODUCT,
                quantity=45,
                reorder_threshold=10,
                unit_cost=1250.00,
                notes="Complete control panel with PLC"
            ),
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Pneumatic Cylinder",
                location=Location.MEXICO,
                type=ItemType.PART,
                quantity=120,
                reorder_threshold=25,
                unit_cost=87.50,
                notes="Double-acting pneumatic cylinder"
            ),
            
            # US DC
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Sensor Array Kit",
                location=Location.US_DC,
                type=ItemType.PART,
                quantity=300,
                reorder_threshold=60,
                unit_cost=45.99,
                notes="Multi-sensor array for automation"
            ),
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Robotic Arm Unit",
                location=Location.US_DC,
                type=ItemType.PRODUCT,
                quantity=25,
                reorder_threshold=5,
                unit_cost=8500.00,
                notes="6-axis industrial robotic arm"
            ),
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Cable Harness",
                location=Location.US_DC,
                type=ItemType.PART,
                quantity=400,
                reorder_threshold=80,
                unit_cost=23.50,
                notes="Pre-assembled cable harness"
            ),
            
            # Private Storage
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Valve Assembly",
                location=Location.PRIVATE_STORAGE,
                type=ItemType.PART,
                quantity=80,
                reorder_threshold=20,
                unit_cost=67.25,
                notes="Solenoid valve assembly"
            ),
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Pressure Gauge",
                location=Location.PRIVATE_STORAGE,
                type=ItemType.PART,
                quantity=150,
                reorder_threshold=30,
                unit_cost=34.99,
                notes="Digital pressure gauge"
            ),
            
            # In Transit
            InventoryItem(
                id=str(uuid.uuid4()),
                name="Gearbox Assembly",
                location=Location.IN_TRANSIT,
                type=ItemType.PRODUCT,
                quantity=50,
                reorder_threshold=10,
                unit_cost=675.00,
                notes="Industrial gearbox, in transit from China to US DC"
            ),
        ]
        
        for item in inventory_items:
            db.add(item)
        
        db.commit()
        print(f"Successfully seeded {len(inventory_items)} inventory items!")
        
        # Print summary
        print("\nInventory Summary:")
        for location in Location:
            count = db.query(InventoryItem).filter(InventoryItem.location == location).count()
            print(f"  {location.value}: {count} items")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Seeding database with sample inventory data...")
    seed_database()
    print("Done!")