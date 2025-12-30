from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import uuid
from ..database import get_db
from ..models.user import User, UserRole
from ..models.inventory import InventoryItem, InventoryLog, Location, ItemType, LogAction
from ..schemas.inventory import (
    InventoryItemCreate,
    InventoryItemUpdate,
    InventoryItemResponse,
    InventoryLogResponse
)
from ..utils.auth import get_current_user, require_role

router = APIRouter(prefix="/inventory", tags=["Inventory"])


def check_location_access(user: User, item_location: str) -> bool:
    """Check if user has access to the item's location"""
    if user.role in [UserRole.ADMIN, UserRole.EDITOR]:
        return True
    if user.role == UserRole.LOCATION_EDITOR:
        return user.assigned_location == item_location
    return False  # Viewer has read-only access


@router.get("")
async def get_inventory(
    location: Optional[Location] = None,
    item_type: Optional[ItemType] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all inventory items with optional filters"""
    query = db.query(InventoryItem)
    
    # LocationEditor can only see their assigned location
    if current_user.role == UserRole.LOCATION_EDITOR and current_user.assigned_location:
        query = query.filter(InventoryItem.location == current_user.assigned_location)
    elif location:
        query = query.filter(InventoryItem.location == location)
    
    if item_type:
        query = query.filter(InventoryItem.type == item_type)
    
    items = query.all()
    
    # Convert to camelCase for frontend
    result = []
    for item in items:
        result.append({
            'id': item.id,
            'name': item.name,
            'location': item.location.value,
            'type': item.type.value,
            'quantity': item.quantity,
            'reorderThreshold': item.reorder_threshold,
            'unitCost': item.unit_cost,
            'notes': item.notes,
            'lastUpdated': item.last_updated.isoformat() if item.last_updated else None
        })
    
    return JSONResponse(content=result)


@router.get("/{item_id}", response_model=InventoryItemResponse)
async def get_inventory_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific inventory item"""
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # LocationEditor can only view items in their assigned location
    if current_user.role == UserRole.LOCATION_EDITOR:
        if current_user.assigned_location != item.location.value:
            raise HTTPException(status_code=403, detail="Access denied to this location")
    
    return item


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_inventory_item(
    item_data: InventoryItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["Admin", "Editor", "LocationEditor"]))
):
    """Create a new inventory item"""
    # LocationEditor can only create items in their assigned location
    if current_user.role == UserRole.LOCATION_EDITOR:
        if current_user.assigned_location != item_data.location.value:
            raise HTTPException(status_code=403, detail="Can only create items in your assigned location")
    
    item = InventoryItem(
        id=str(uuid.uuid4()),
        **item_data.model_dump()
    )
    db.add(item)
    
    # Create log entry
    log = InventoryLog(
        id=str(uuid.uuid4()),
        item_id=item.id,
        item_name=item.name,
        user_id=current_user.id,
        user_name=current_user.name,
        action=LogAction.CREATE,
        new_quantity=item.quantity,
        note="Initial creation"
    )
    db.add(log)
    
    db.commit()
    db.refresh(item)
    
    # Convert to camelCase for frontend
    result = {
        'id': item.id,
        'name': item.name,
        'location': item.location.value,
        'type': item.type.value,
        'quantity': item.quantity,
        'reorderThreshold': item.reorder_threshold,
        'unitCost': item.unit_cost,
        'notes': item.notes,
        'lastUpdated': item.last_updated.isoformat() if item.last_updated else None
    }
    
    return JSONResponse(content=result, status_code=201)


@router.put("/{item_id}")
async def update_inventory_item(
    item_id: str,
    item_data: InventoryItemUpdate,
    note: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["Admin", "Editor", "LocationEditor"]))
):
    """Update an inventory item"""
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # LocationEditor can only update items in their assigned location
    if current_user.role == UserRole.LOCATION_EDITOR:
        if current_user.assigned_location != item.location.value:
            raise HTTPException(status_code=403, detail="Can only update items in your assigned location")
    
    previous_quantity = item.quantity
    update_data = item_data.model_dump(exclude_unset=True)
    
    for key, value in update_data.items():
        setattr(item, key, value)
    
    # Create log entry if quantity changed
    if "quantity" in update_data and update_data["quantity"] != previous_quantity:
        log = InventoryLog(
            id=str(uuid.uuid4()),
            item_id=item.id,
            item_name=item.name,
            user_id=current_user.id,
            user_name=current_user.name,
            action=LogAction.UPDATE,
            previous_quantity=previous_quantity,
            new_quantity=item.quantity,
            note=note or "Quantity update"
        )
        db.add(log)
    
    db.commit()
    db.refresh(item)
    
    # Convert to camelCase for frontend
    result = {
        'id': item.id,
        'name': item.name,
        'location': item.location.value,
        'type': item.type.value,
        'quantity': item.quantity,
        'reorderThreshold': item.reorder_threshold,
        'unitCost': item.unit_cost,
        'notes': item.notes,
        'lastUpdated': item.last_updated.isoformat() if item.last_updated else None
    }
    
    return JSONResponse(content=result)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_inventory_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["Admin"]))
):
    """Delete an inventory item"""
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # Create log entry
    log = InventoryLog(
        id=str(uuid.uuid4()),
        item_id=item.id,
        item_name=item.name,
        user_id=current_user.id,
        user_name=current_user.name,
        action=LogAction.DELETE,
        previous_quantity=item.quantity,
        note="Item deleted"
    )
    db.add(log)
    
    db.delete(item)
    db.commit()
    return None


@router.get("/{item_id}/logs", response_model=List[InventoryLogResponse])
async def get_item_logs(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all logs for a specific inventory item"""
    logs = db.query(InventoryLog).filter(
        InventoryLog.item_id == item_id
    ).order_by(InventoryLog.timestamp.desc()).all()
    
    return logs