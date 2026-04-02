from datetime import date, datetime, timedelta
from typing import Any

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query

from app.db.database import get_database
from app.models.sale import Sale

router = APIRouter(prefix="/sales", tags=["sales"])


def _parse_object_id(id_value: str) -> ObjectId:
    if not ObjectId.is_valid(id_value):
        raise HTTPException(status_code=422, detail="Invalid ObjectId format")
    return ObjectId(id_value)


def _serialize_sale(document: dict[str, Any]) -> dict[str, Any]:
    # Some historical records may store `date` as datetime; coerce to date for schema compatibility.
    normalized = dict(document)
    normalized["_id"] = str(normalized["_id"])

    raw_date = normalized.get("date")
    if isinstance(raw_date, datetime):
        normalized["date"] = raw_date.date()

    return Sale(**normalized).model_dump(by_alias=True)


@router.post("")
async def add_sale(sale: Sale, db=Depends(get_database)):
    _parse_object_id(sale.product_id)
    product = await db.products.find_one({"_id": ObjectId(sale.product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    payload = sale.model_dump(by_alias=False, exclude={"id"})
    payload["created_at"] = payload.get("created_at", datetime.utcnow())
    payload["date"] = payload["date"].isoformat() if isinstance(payload["date"], date) else payload["date"]

    result = await db.sales.insert_one(payload)
    created = await db.sales.find_one({"_id": result.inserted_id})
    return _serialize_sale(created)


@router.get("/{product_id}")
async def get_sales(product_id: str, db=Depends(get_database)):
    _parse_object_id(product_id)
    sales = []
    cursor = db.sales.find({"product_id": product_id}).sort("date", 1)
    async for item in cursor:
        sales.append(_serialize_sale(item))
    return sales


@router.get("/{product_id}/recent")
async def get_recent_sales(product_id: str, days: int = Query(default=30, ge=1, le=365), db=Depends(get_database)):
    _parse_object_id(product_id)
    since = (datetime.utcnow().date() - timedelta(days=days)).isoformat()
    sales = []
    cursor = db.sales.find({"product_id": product_id, "date": {"$gte": since}}).sort("date", 1)
    async for item in cursor:
        sales.append(_serialize_sale(item))
    return sales
