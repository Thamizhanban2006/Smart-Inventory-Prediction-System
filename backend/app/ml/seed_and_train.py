from datetime import datetime, timedelta

import numpy as np
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorClient

from app.db.database import DB_NAME, MONGO_URI
from app.ml.train_model import train_and_save


async def seed_and_train() -> None:
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]

    await db.products.delete_many({})
    await db.sales.delete_many({})

    product_specs = [
        {"name": "Rice", "category": "Grains", "stock": 180},
        {"name": "Sugar", "category": "Sweeteners", "stock": 140},
        {"name": "Oil", "category": "Cooking", "stock": 110},
    ]

    inserted_products = []
    for spec in product_specs:
        payload = {**spec, "created_at": datetime.utcnow()}
        result = await db.products.insert_one(payload)
        inserted_products.append({"_id": result.inserted_id, **spec})

    np.random.seed(42)
    start_day = datetime.utcnow().date() - timedelta(days=59)

    all_sales = []
    training_data = []

    for product_index, product in enumerate(inserted_products):
        base = 14 + (product_index * 2)
        trend = 0.08 + (product_index * 0.02)
        noise = np.random.normal(0, 2, 60)

        for offset in range(60):
            sale_day = start_day + timedelta(days=offset)
            quantity = max(0, int(round(base + (offset * trend) + noise[offset])))
            row = {
                "product_id": str(product["_id"]),
                "date": sale_day.isoformat(),
                "quantity_sold": quantity,
                "created_at": datetime.utcnow(),
            }
            all_sales.append(row)
            training_data.append({"date": sale_day.isoformat(), "quantity_sold": quantity})

    if all_sales:
        await db.sales.insert_many(all_sales)

    score = train_and_save(training_data)
    client.close()

    print("Seeded 3 products and 180 sales records.")
    print(f"Model trained and saved. R2 score: {score:.4f}")


if __name__ == "__main__":
    import asyncio

    asyncio.run(seed_and_train())
