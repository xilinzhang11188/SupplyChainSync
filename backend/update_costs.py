"""
Update existing inventory items with unit costs
"""
import sys
from pathlib import Path

# Add the parent directory to the path so we can import app modules
sys.path.insert(0, str(Path(__file__).parent))

from app.database import SessionLocal
from app.models.inventory import InventoryItem

def update_costs():
    """Update existing inventory items with unit costs"""
    db = SessionLocal()
    
    try:
        items = db.query(InventoryItem).all()
        
        if not items:
            print("No inventory items found in database")
            return
        
        print(f"Found {len(items)} inventory items. Updating unit costs...")
        
        # Sample unit costs based on item type and location
        cost_map = {
            "Hydraulic Pump": 245.50,
            "Steel Bearing": 12.75,
            "Electric Motor": 389.99,
            "Conveyor Belt": 156.25,
            "Control Panel": 1250.00,
            "Pneumatic Cylinder": 87.50,
            "Sensor Array": 45.99,
            "Robotic Arm": 8500.00,
            "Cable Harness": 23.50,
            "Valve Assembly": 67.25,
            "Pressure Gauge": 34.99,
            "Gearbox": 675.00,
        }
        
        for item in items:
            # Try to match item name to cost map
            matched = False
            for key, cost in cost_map.items():
                if key.lower() in item.name.lower():
                    item.unit_cost = cost
                    matched = True
                    print(f"  Updated '{item.name}' -> ${cost}")
                    break
            
            if not matched:
                # Default cost based on type
                if item.type.value == "Product":
                    item.unit_cost = 500.00
                else:
                    item.unit_cost = 50.00
                print(f"  Updated '{item.name}' -> ${item.unit_cost} (default)")
        
        db.commit()
        print(f"\nSuccessfully updated {len(items)} items!")
        
        # Print summary
        print("\nUpdated Inventory:")
        for item in items:
            total_value = item.quantity * item.unit_cost
            print(f"  {item.name} ({item.location.value}): {item.quantity} × ${item.unit_cost:.2f} = ${total_value:.2f}")
        
    except Exception as e:
        print(f"Error updating costs: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Updating inventory item costs...")
    update_costs()
    print("Done!")