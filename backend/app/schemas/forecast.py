from pydantic import BaseModel
from typing import Optional
from ..models.forecast import ForecastStatus


class SalesForecastBase(BaseModel):
    product_id: str
    product_name: str
    period: str
    target_units: int


class SalesForecastCreate(SalesForecastBase):
    pass


class SalesForecastUpdate(BaseModel):
    product_id: Optional[str] = None
    product_name: Optional[str] = None
    period: Optional[str] = None
    target_units: Optional[int] = None
    status: Optional[ForecastStatus] = None


class SalesForecastResponse(SalesForecastBase):
    id: str
    status: ForecastStatus
    
    class Config:
        from_attributes = True