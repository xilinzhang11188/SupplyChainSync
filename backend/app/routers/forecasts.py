from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid
from ..database import get_db
from ..models.user import User
from ..models.forecast import SalesForecast, ForecastStatus
from ..schemas.forecast import (
    SalesForecastCreate,
    SalesForecastUpdate,
    SalesForecastResponse
)
from ..utils.auth import get_current_user, require_role

router = APIRouter(prefix="/forecasts", tags=["Forecasts"])


@router.get("", response_model=List[SalesForecastResponse])
async def get_forecasts(
    status_filter: ForecastStatus = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all sales forecasts"""
    query = db.query(SalesForecast)
    
    if status_filter:
        query = query.filter(SalesForecast.status == status_filter)
    
    return query.all()


@router.get("/{forecast_id}", response_model=SalesForecastResponse)
async def get_forecast(
    forecast_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific forecast"""
    forecast = db.query(SalesForecast).filter(SalesForecast.id == forecast_id).first()
    if not forecast:
        raise HTTPException(status_code=404, detail="Forecast not found")
    return forecast


@router.post("", response_model=SalesForecastResponse, status_code=status.HTTP_201_CREATED)
async def create_forecast(
    forecast_data: SalesForecastCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["Admin", "Editor", "LocationEditor"]))
):
    """Create a new sales forecast"""
    forecast = SalesForecast(
        id=str(uuid.uuid4()),
        status=ForecastStatus.ACTIVE,
        **forecast_data.model_dump()
    )
    db.add(forecast)
    db.commit()
    db.refresh(forecast)
    return forecast


@router.put("/{forecast_id}", response_model=SalesForecastResponse)
async def update_forecast(
    forecast_id: str,
    forecast_data: SalesForecastUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["Admin", "Editor", "LocationEditor"]))
):
    """Update a sales forecast"""
    forecast = db.query(SalesForecast).filter(SalesForecast.id == forecast_id).first()
    if not forecast:
        raise HTTPException(status_code=404, detail="Forecast not found")
    
    update_data = forecast_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(forecast, key, value)
    
    db.commit()
    db.refresh(forecast)
    return forecast


@router.delete("/{forecast_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_forecast(
    forecast_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["Admin"]))
):
    """Delete a sales forecast"""
    forecast = db.query(SalesForecast).filter(SalesForecast.id == forecast_id).first()
    if not forecast:
        raise HTTPException(status_code=404, detail="Forecast not found")
    
    db.delete(forecast)
    db.commit()
    return None