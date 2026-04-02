from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class Sale(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: Optional[str] = Field(default=None, alias="_id")
    product_id: str
    date: date
    quantity_sold: int = Field(ge=0)
    created_at: datetime = Field(default_factory=datetime.utcnow)
