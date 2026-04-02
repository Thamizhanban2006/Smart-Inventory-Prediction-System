from datetime import datetime
from typing import Any

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.db.database import get_database
from app.models.product import Product

router = APIRouter(prefix="/products", tags=["products"])


class StockUpdate(BaseModel):
    stock: int = Field(ge=0)


def _parse_object_id(id_value: str) -> ObjectId:
    if not ObjectId.is_valid(id_value):
        raise HTTPException(status_code=422, detail="Invalid ObjectId format")
    return ObjectId(id_value)


def _serialize_product(document: dict[str, Any]) -> dict[str, Any]:
    document["_id"] = str(document["_id"])
    return Product(**document).model_dump(by_alias=True)


@router.post("")
async def create_product(product: Product, db=Depends(get_database)):
    payload = product.model_dump(by_alias=False, exclude={"id"})
    payload["created_at"] = payload.get("created_at", datetime.utcnow())
    result = await db.products.insert_one(payload)
    created = await db.products.find_one({"_id": result.inserted_id})
    return _serialize_product(created)


@router.get("")
async def list_products(db=Depends(get_database)):
    products = []
    async for item in db.products.find({}):
        products.append(_serialize_product(item))
    return products


@router.get("/{id}")
async def get_product(id: str, db=Depends(get_database)):
    object_id = _parse_object_id(id)
    product = await db.products.find_one({"_id": object_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return _serialize_product(product)


@router.put("/{id}/stock")
async def update_stock(id: str, body: StockUpdate, db=Depends(get_database)):
    object_id = _parse_object_id(id)
    update_result = await db.products.update_one({"_id": object_id}, {"$set": {"stock": body.stock}})
    if update_result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    updated = await db.products.find_one({"_id": object_id})
    return _serialize_product(updated)


@router.delete("/{id}")
async def delete_product(id: str, db=Depends(get_database)):
    object_id = _parse_object_id(id)
    delete_result = await db.products.delete_one({"_id": object_id})
    if delete_result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    await db.sales.delete_many({"product_id": id})
    return {"message": "Product deleted"}
