from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..models.inventory import Location, ItemType, LogAction


class InventoryItemBase(BaseModel):
    name: str
    location: Location
    type: ItemType
    quantity: int
    reorder_threshold: int
    unit_cost: float
    notes: Optional[str] = None


class InventoryItemCreate(InventoryItemBase):
    pass


class InventoryItemUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[Location] = None
    type: Optional[ItemType] = None
    quantity: Optional[int] = None
    reorder_threshold: Optional[int] = None
    unit_cost: Optional[float] = None
    notes: Optional[str] = None


class InventoryItemResponse(InventoryItemBase):
    id: str
    last_updated: datetime
    
    class Config:
        from_attributes = True
        populate_by_name = True
        
        # Convert snake_case to camelCase for frontend
        json_schema_extra = {
            "example": {
                "id": "123",
                "name": "Widget",
                "location": "China",
                "type": "Part",
                "quantity": 100,
                "reorderThreshold": 20,
                "unitCost": 5.50,
                "notes": "Sample item",
                "lastUpdated": "2024-01-01T00:00:00"
            }
        }
    
    def model_dump(self, **kwargs):
        data = super().model_dump(**kwargs)
        # Convert snake_case keys to camelCase
        return {
            'id': data['id'],
            'name': data['name'],
            'location': data['location'],
            'type': data['type'],
            'quantity': data['quantity'],
            'reorderThreshold': data['reorder_threshold'],
            'unitCost': data['unit_cost'],
            'notes': data.get('notes'),
            'lastUpdated': data['last_updated'].isoformat() if isinstance(data['last_updated'], datetime) else data['last_updated']
        }


class InventoryLogBase(BaseModel):
    item_id: str
    item_name: str
    user_id: str
    user_name: str
    action: LogAction
    previous_quantity: Optional[int] = None
    new_quantity: Optional[int] = None
    note: Optional[str] = None


class InventoryLogCreate(InventoryLogBase):
    pass


class InventoryLogResponse(InventoryLogBase):
    id: str
    timestamp: datetime
    
    class Config:
        from_attributes = True
        populate_by_name = True
    
    def model_dump(self, **kwargs):
        data = super().model_dump(**kwargs)
        # Convert snake_case keys to camelCase for frontend
        return {
            'id': data['id'],
            'itemId': data['item_id'],
            'itemName': data['item_name'],
            'userId': data['user_id'],
            'userName': data['user_name'],
            'action': data['action'],
            'previousQuantity': data.get('previous_quantity'),
            'newQuantity': data.get('new_quantity'),
            'note': data.get('note'),
            'timestamp': data['timestamp'].isoformat() if isinstance(data['timestamp'], datetime) else data['timestamp']
        }