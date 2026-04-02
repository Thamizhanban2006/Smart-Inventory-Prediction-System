import { useEffect, useMemo, useState } from "react";

import { getProducts, predictDemand } from "../api/client";
import StatCard from "../components/StatCard";

function Predict() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const loadProducts = async () => {
      setError("");
      try {
        const data = await getProducts();
        setProducts(data);
        if (data.length > 0) {
          setSelectedProduct(data[0]._id);
        }
      } catch (err) {
        setError(err.message || "Failed to load products");
      }
    };
    loadProducts();
  }, []);

  const runPrediction = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await predictDemand(selectedProduct);
      if (data.error === "insufficient_data") {
        setError("Need at least 3 days of sales data for this product before prediction.");
      } else {
        setResult(data);
      }
    } catch (err) {
      if ((err.message || "").includes("insufficient_data")) {
        setError("Need at least 3 days of sales data for this product before prediction.");
      } else {
        setError(err.message || "Failed to run prediction");
      }
    } finally {
      setLoading(false);
    }
  };

  const trendBadge = useMemo(() => {
    if (!result) {
      return null;
    }
    if (result.trend === "increasing") {
      return <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-semibold text-emerald-200">↑ Increasing</span>;
    }
    if (result.trend === "decreasing") {
      return <span className="rounded-full bg-rose-500/20 px-3 py-1 text-sm font-semibold text-rose-200">↓ Decreasing</span>;
    }
    return <span className="rounded-full bg-slate-500/30 px-3 py-1 text-sm font-semibold text-slate-200">→ Stable</span>;
  }, [result]);

  return (
    <section className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">Demand Prediction</h1>
      {error ? <div className="glass-card border border-rose-300/30 bg-rose-500/10 p-4 text-rose-100">{error}</div> : null}

      <div className="glass-card flex flex-col gap-3 p-4 md:flex-row md:items-end">
        <div className="w-full md:w-80">
          <label className="mb-2 block text-sm font-semibold text-slate-300">Select Product</label>
          <select
            className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-white outline-none focus:border-brand-400"
            value={selectedProduct}
            onChange={(event) => setSelectedProduct(event.target.value)}
          >
            {products.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={runPrediction}
          disabled={loading || !selectedProduct}
          className="rounded-xl bg-brand-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Running..." : "Run Prediction"}
        </button>
      </div>

      {result ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <StatCard title="Predicted Demand" value={result.predicted_demand} subtitle="Next-day forecast" color="blue" />
            <StatCard
              title="Suggested Restock"
              value={result.suggested_restock}
              subtitle="Includes 20% safety buffer"
              color={result.suggested_restock > 0 ? "red" : "green"}
            />
            <StatCard title="Current Stock" value={result.current_stock} subtitle="Available inventory" color="amber" />
          </div>
          <div className="glass-card flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-slate-400">Model Accuracy</p>
              <p className="text-xl font-bold text-white">{(result.r2_score * 100).toFixed(2)}%</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-300">Trend:</span>
              {trendBadge}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default Predict;
