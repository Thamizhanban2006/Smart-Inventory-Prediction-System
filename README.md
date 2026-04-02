# Smart Inventory Prediction System (InventoryIQ)

A production-ready full-stack inventory system that tracks products and sales, predicts next-day demand with machine learning, and surfaces stock risk alerts before stockouts happen.

## Tech Stack

- Frontend: React (Vite), React Router, Recharts, Axios, Tailwind CSS
- Backend: FastAPI, Motor (async MongoDB), Pydantic v2
- ML: scikit-learn (LinearRegression), pandas, numpy, joblib
- Database: MongoDB (local for development, Atlas for production)
- Deployment: Frontend on Vercel, Backend on Render, DB on MongoDB Atlas

## Architecture (ASCII)

```text
+---------------------+            HTTPS            +---------------------------+
|  Vercel Frontend    |  ------------------------>  |  Render FastAPI Backend   |
|  React + Recharts   |                             |  REST + ML Inference      |
+---------------------+                             +------------+--------------+
         |                                                         |
         |                                                         |
         |                                          Motor Async Client (MongoDB)
         |                                                         |
         v                                                         v
+---------------------+                             +---------------------------+
| Browser UI          |                             | MongoDB Atlas / Local     |
| Dashboard, Alerts,  |                             | products, sales collections|
| Product Ops, Predict|                             +---------------------------+
+---------------------+
```

## Project Structure

```text
inventory-system/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── routes/
│   │   │   ├── products.py
│   │   │   ├── sales.py
│   │   │   └── predictions.py
│   │   ├── models/
│   │   │   ├── product.py
│   │   │   └── sale.py
│   │   ├── services/
│   │   │   └── prediction_service.py
│   │   ├── ml/
│   │   │   ├── train_model.py
│   │   │   ├── predict.py
│   │   │   └── seed_and_train.py
│   │   └── db/
│   │       └── database.py
│   ├── .env
│   ├── .env.example
│   ├── requirements.txt
│   └── render.yaml
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Predict.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── AlertBadge.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   └── vercel.json
└── README.md
```

## Local Setup

### 1. Backend Setup

```bash
cd backend
python -m pip install -r requirements.txt
```

Create backend environment file:

```env
MONGO_URI=mongodb://localhost:27017
DB_NAME=inventory_db
```

Run backend:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Health check:

```bash
curl http://127.0.0.1:8000/
```

Expected:

```json
{"status":"ok","version":"1.0.0"}
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create frontend environment file:

```env
VITE_API_URL=http://localhost:8000
```

Run frontend:

```bash
npm run dev
```

Open:

- http://localhost:5173

## Seed Data and Train the Model

From backend directory:

```bash
python -m app.ml.seed_and_train
```

What it does:

- Inserts 3 sample products: Rice, Sugar, Oil
- Generates 60 days of realistic synthetic sales per product (180 records total)
- Trains LinearRegression model
- Saves model to `backend/app/ml/model.pkl`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| POST | `/products` | Create product |
| GET | `/products` | List all products |
| GET | `/products/{id}` | Get single product |
| PUT | `/products/{id}/stock` | Update stock only |
| DELETE | `/products/{id}` | Delete product |
| POST | `/sales` | Add sale record |
| GET | `/sales/{product_id}` | Sales for product (date asc) |
| GET | `/sales/{product_id}/recent?days=30` | Last N days sales |
| POST | `/predict/{product_id}` | Run prediction for one product |
| GET | `/alerts` | All products where predicted demand > stock |

### Error Behaviors

- MongoDB unavailable: API returns `503` with `{"detail": "Database not connected"}`
- Product not found: `404` with `{"detail": "Product not found"}`
- Invalid ObjectId: `422` with `{"detail": "Invalid ObjectId format"}`
- Not enough sales history: prediction returns:

```json
{"error":"insufficient_data","message":"Need at least 3 days of sales data"}
```

## Deployment Guide

### 1. MongoDB Atlas (Production DB)

1. Create a free M0 cluster.
2. Create database user with `readWrite` on `inventory_db`.
3. Network access: whitelist `0.0.0.0/0` for Render dynamic IP compatibility.
4. Copy Atlas connection string and set as `MONGO_URI` in Render.

### 2. Backend on Render

The backend includes `backend/render.yaml`:

```yaml
services:
  - type: web
    name: inventory-api
    env: python
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn app.main:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: MONGO_URI
        sync: false
      - key: DB_NAME
        value: inventory_db
```

Render dashboard settings:

- Root directory: `backend`
- Required env var:
  - `MONGO_URI=<your-atlas-uri>`
  - `DB_NAME=inventory_db`

### 3. Frontend on Vercel

The frontend includes `frontend/vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

Vercel dashboard settings:

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Env var:
  - `VITE_API_URL=https://<your-render-service>.onrender.com`

## Environment Variables

### Backend (`backend/.env`)

| Name | Required | Example | Description |
|---|---|---|---|
| `MONGO_URI` | Yes | `mongodb://localhost:27017` or Atlas URI | MongoDB connection string |
| `DB_NAME` | Yes | `inventory_db` | Database name |

### Frontend (`frontend/.env`)

| Name | Required | Example | Description |
|---|---|---|---|
| `VITE_API_URL` | Yes | `http://localhost:8000` | Backend API base URL |

## Notes

- The prediction model retrains from the latest 30-day product sales at prediction time.
- Suggested restock is computed as `max(0, ceil((predicted_demand - current_stock) * 1.2))`.
- Frontend displays inline errors and explicit empty states to avoid blank screens.
