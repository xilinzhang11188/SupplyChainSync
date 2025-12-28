from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid
from ..database import get_db
from ..models.user import User
from ..models.calculation import CostCalculation
from ..schemas.calculation import CostCalculationCreate, CostCalculationResponse
from ..utils.auth import get_current_user, require_role

router = APIRouter(prefix="/calculations", tags=["Cost Calculations"])


@router.get("", response_model=List[CostCalculationResponse])
async def get_calculations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all cost calculations"""
    return db.query(CostCalculation).order_by(CostCalculation.timestamp.desc()).all()


@router.get("/{calculation_id}", response_model=CostCalculationResponse)
async def get_calculation(
    calculation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific cost calculation"""
    calc = db.query(CostCalculation).filter(CostCalculation.id == calculation_id).first()
    if not calc:
        raise HTTPException(status_code=404, detail="Calculation not found")
    return calc


@router.post("", response_model=CostCalculationResponse, status_code=status.HTTP_201_CREATED)
async def create_calculation(
    calc_data: CostCalculationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["Admin", "Editor", "LocationEditor"]))
):
    """Create a new cost calculation"""
    calc = CostCalculation(
        id=str(uuid.uuid4()),
        **calc_data.model_dump()
    )
    db.add(calc)
    db.commit()
    db.refresh(calc)
    return calc


@router.delete("/{calculation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_calculation(
    calculation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["Admin"]))
):
    """Delete a cost calculation"""
    calc = db.query(CostCalculation).filter(CostCalculation.id == calculation_id).first()
    if not calc:
        raise HTTPException(status_code=404, detail="Calculation not found")
    
    db.delete(calc)
    db.commit()
    return None