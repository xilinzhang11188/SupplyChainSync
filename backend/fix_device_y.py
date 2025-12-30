"""Fix Device Y location from Garage to Private_Storage"""
from app.database import SessionLocal
from app.models.inventory import InventoryItem, Location

def fix_device_y():
    db = SessionLocal()
    try:
        # Find Device Y with Garage location
        device_y = db.query(InventoryItem).filter(
            InventoryItem.name == "Device Model Y",
            InventoryItem.location == "Garage"
        ).first()
        
        if device_y:
            print(f"Found Device Y at location: {device_y.location}")
            device_y.location = Location.PRIVATE_STORAGE
            db.commit()
            print(f"Updated Device Y location to: {device_y.location}")
        else:
            print("Device Y with Garage location not found")
            
        # Check all Device Y records
        all_device_y = db.query(InventoryItem).filter(
            InventoryItem.name == "Device Model Y"
        ).all()
        print(f"\nAll Device Y records:")
        for item in all_device_y:
            print(f"  ID: {item.id}, Location: {item.location}, Type: {item.type}")
            
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    fix_device_y()