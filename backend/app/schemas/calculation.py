from pydantic import BaseModel
from datetime import datetime


class CostCalculationBase(BaseModel):
    item_id: str
    item_name: str
    units_short: int
    sales_price: float
    expedite_cost: float
    clv_risk: float
    total_cost: float


class CostCalculationCreate(CostCalculationBase):
    pass


class CostCalculationResponse(CostCalculationBase):
    id: str
    timestamp: datetime
    
    class Config:
        from_attributes = True