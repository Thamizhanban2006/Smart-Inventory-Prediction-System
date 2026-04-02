import math
from datetime import date, datetime, timedelta
from statistics import mean

from bson import ObjectId
from fastapi import HTTPException

from app.ml.predict import predict_next_day
from app.ml.train_model import train_and_save


async def run_prediction(product_id: str, db) -> dict:
    if not ObjectId.is_valid(product_id):
        raise HTTPException(status_code=422, detail="Invalid ObjectId format")

    product = await db.products.find_one({"_id": ObjectId(product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    since = (datetime.utcnow().date() - timedelta(days=30)).isoformat()
    sales_cursor = db.sales.find({"product_id": product_id, "date": {"$gte": since}}).sort("date", 1)
    sales_docs = [doc async for doc in sales_cursor]

    if len(sales_docs) < 3:
        return {"error": "insufficient_data", "message": "Need at least 3 days of sales data"}

    training_rows = []
    for doc in sales_docs:
        sale_date = doc.get("date")
        if isinstance(sale_date, str):
            parsed_date = date.fromisoformat(sale_date)
        elif isinstance(sale_date, datetime):
            parsed_date = sale_date.date()
        else:
            parsed_date = sale_date
        training_rows.append({"date": parsed_date.isoformat(), "quantity_sold": int(doc.get("quantity_sold", 0))})

    r2_score = train_and_save(training_rows)

    quantities = [int(item.get("quantity_sold", 0)) for item in sales_docs]
    recent_7 = (quantities[-7:] + [0] * 7)[:7]
    predicted_demand = predict_next_day(recent_7)

    avg_recent = mean(recent_7) if recent_7 else 0
    prev_7_raw = quantities[-14:-7]
    prev_7 = (prev_7_raw + [0] * 7)[:7]
    avg_prev = mean(prev_7) if prev_7 else 0

    if avg_recent > avg_prev * 1.1:
        trend = "increasing"
    elif avg_recent < avg_prev * 0.9:
        trend = "decreasing"
    else:
        trend = "stable"

    current_stock = int(product.get("stock", 0))
    suggested_restock = max(0, math.ceil((predicted_demand - current_stock) * 1.2))

    return {
        "product_id": product_id,
        "product_name": product.get("name", "Unknown"),
        "predicted_demand": predicted_demand,
        "current_stock": current_stock,
        "suggested_restock": suggested_restock,
        "trend": trend,
        "r2_score": round(float(r2_score), 4),
    }
