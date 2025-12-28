from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models.user import User
from ..models.inventory import InventoryLog
from ..schemas.inventory import InventoryLogResponse
from ..utils.auth import get_current_user

router = APIRouter(prefix="/logs", tags=["Logs"])


@router.get("", response_model=List[InventoryLogResponse])
async def get_logs(
    item_id: Optional[str] = None,
    user_id: Optional[str] = None,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get inventory logs with optional filters"""
    query = db.query(InventoryLog)
    
    if item_id:
        query = query.filter(InventoryLog.item_id == item_id)
    if user_id:
        query = query.filter(InventoryLog.user_id == user_id)
    
    return query.order_by(InventoryLog.timestamp.desc()).limit(limit).all()