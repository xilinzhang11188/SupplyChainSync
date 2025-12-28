from sqlalchemy import Column, String, Integer, Float, DateTime
from datetime import datetime
from ..database import Base


class CostCalculation(Base):
    __tablename__ = "cost_calculations"
    
    id = Column(String, primary_key=True, index=True)
    item_id = Column(String, nullable=False, index=True)
    item_name = Column(String, nullable=False)
    units_short = Column(Integer, nullable=False)
    sales_price = Column(Float, nullable=False)
    expedite_cost = Column(Float, nullable=False)
    clv_risk = Column(Float, nullable=False)
    total_cost = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)