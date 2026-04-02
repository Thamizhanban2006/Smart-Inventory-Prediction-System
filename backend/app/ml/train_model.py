from datetime import date
from pathlib import Path

import joblib
import numpy as np
from sklearn.linear_model import LinearRegression

MODEL_PATH = Path(__file__).resolve().parent / "model.pkl"


def train_and_save(sales_data: list[dict]) -> float:
    if len(sales_data) < 2:
        raise ValueError("Need at least 2 rows to train model")

    sorted_sales = sorted(sales_data, key=lambda x: x["date"])
    x_values = []
    y_values = []

    for row in sorted_sales:
        sale_date = row["date"]
        if isinstance(sale_date, str):
            sale_date = date.fromisoformat(sale_date)
        ordinal = sale_date.toordinal()
        x_values.append([ordinal])
        y_values.append(int(row["quantity_sold"]))

    x_arr = np.array(x_values)
    y_arr = np.array(y_values)

    model = LinearRegression()
    model.fit(x_arr, y_arr)
    r2_score = model.score(x_arr, y_arr)

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    return float(r2_score)
