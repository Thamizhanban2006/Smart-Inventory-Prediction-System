from datetime import datetime, timedelta
from pathlib import Path

import joblib

MODEL_PATH = Path(__file__).resolve().parent / "model.pkl"
_model_cache = None


def _load_model():
    global _model_cache
    if _model_cache is None:
        _model_cache = joblib.load(MODEL_PATH)
    return _model_cache


def predict_next_day(recent_sales: list[int]) -> int:
    _ = (recent_sales + [0] * 7)[:7]
    model = _load_model()
    next_day_ordinal = (datetime.utcnow().date() + timedelta(days=1)).toordinal()
    prediction = model.predict([[next_day_ordinal]])[0]
    return int(max(0, round(float(prediction))))
