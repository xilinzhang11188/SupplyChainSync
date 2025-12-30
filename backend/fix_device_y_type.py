"""Fix Device Y type from PART to PRODUCT"""
from app.database import SessionLocal
from app.models.inventory import InventoryItem, ItemType

def fix_device_y_type():
    db = SessionLocal()
    try:
        # Find Device Y
        device_y = db.query(InventoryItem).filter(
            InventoryItem.name == "Device Y"
        ).first()
        
        if device_y:
            print(f"Found Device Y:")
            print(f"  Current Type: {device_y.type}")
            print(f"  Current Location: {device_y.location}")
            
            device_y.type = ItemType.PRODUCT
            db.commit()
            
            print(f"  Updated Type: {device_y.type}")
            print("Device Y successfully updated to PRODUCT type!")
        else:
            print("Device Y not found")
            
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    fix_device_y_type()