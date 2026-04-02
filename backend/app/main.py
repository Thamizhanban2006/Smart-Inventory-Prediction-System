from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.database import lifespan
from app.routes.predictions import router as prediction_router
from app.routes.products import router as product_router
from app.routes.sales import router as sale_router

app = FastAPI(title="Inventory Prediction API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://inventoryiq.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(product_router)
app.include_router(sale_router)
app.include_router(prediction_router)


@app.get("/")
async def health_check():
    return {"status": "ok", "version": "1.0.0"}
