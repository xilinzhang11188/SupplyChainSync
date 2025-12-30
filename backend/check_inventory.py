"""Check all inventory items"""
from app.database import SessionLocal
from app.models.inventory import InventoryItem

def check_inventory():
    db = SessionLocal()
    try:
        # Get all inventory items
        all_items = db.query(InventoryItem).all()
        
        print(f"Total inventory items: {len(all_items)}\n")
        
        for item in all_items:
            print(f"ID: {item.id}")
            print(f"  Name: {item.name}")
            print(f"  Location: {item.location}")
            print(f"  Type: {item.type}")
            print(f"  Quantity: {item.quantity}")
            print()
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check_inventory()