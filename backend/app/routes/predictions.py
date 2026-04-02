from fastapi import APIRouter, Depends

from app.db.database import get_database
from app.services.prediction_service import run_prediction

router = APIRouter(tags=["predictions"])


@router.post("/predict/{product_id}")
async def predict_product_demand(product_id: str, db=Depends(get_database)):
    return await run_prediction(product_id, db)


@router.get("/alerts")
async def get_alerts(db=Depends(get_database)):
    alerts = []
    products = db.products.find({})
    async for product in products:
        result = await run_prediction(str(product["_id"]), db)
        if result.get("predicted_demand", 0) > result.get("current_stock", 0):
            alerts.append(result)
    return alerts
