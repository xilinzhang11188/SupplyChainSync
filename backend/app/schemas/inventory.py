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