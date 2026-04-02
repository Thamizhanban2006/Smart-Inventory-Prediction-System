import { useEffect, useMemo, useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { getProducts, getSales } from "../api/client";
import LoadingSpinner from "../components/LoadingSpinner";

function Analytics() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getProducts();
        setProducts(data);
        if (data.length > 0) {
          setSelectedProduct(data[0]._id);
        }
      } catch (err) {
        setError(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  useEffect(() => {
    const loadSales = async () => {
      if (!selectedProduct) {
        setSales([]);
        return;
      }
      setError("");
      try {
        const data = await getSales(selectedProduct);
        setSales(data);
      } catch (err) {
        setError(err.message || "Failed to load sales");
      }
    };
    loadSales();
  }, [selectedProduct]);

  const chartData = sales.map((row) => ({
    date: row.date,
    quantity_sold: row.quantity_sold,
  }));

  const stats = useMemo(() => {
    if (sales.length === 0) {
      return { total: 0, avg: 0, peak: "N/A" };
    }
    const total = sales.reduce((acc, item) => acc + Number(item.quantity_sold || 0), 0);
    const avg = total / sales.length;
    const peak = sales.reduce((max, item) => (item.quantity_sold > max.quantity_sold ? item : max), sales[0]);
    return { total, avg, peak: `${peak.date} (${peak.quantity_sold})` };
  }, [sales]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <section className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">Sales Analytics</h1>
      {error ? <div className="glass-card border border-rose-300/30 bg-rose-500/10 p-4 text-rose-100">{error}</div> : null}

      <div className="glass-card p-4">
        <label className="mb-2 block text-sm font-semibold text-slate-300">Select Product</label>
        <select
          className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-white outline-none focus:border-brand-400 md:w-80"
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

      <div className="glass-card p-4">
        {chartData.length === 0 ? (
          <p className="py-12 text-center text-slate-300">No data available for this product yet.</p>
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="quantity_sold" stroke="#2e9a87" strokeWidth={3} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="glass-card p-4">
          <p className="text-sm text-slate-400">Total Sold</p>
          <p className="mt-2 text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-sm text-slate-400">Avg Per Day</p>
          <p className="mt-2 text-2xl font-bold text-white">{stats.avg.toFixed(2)}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-sm text-slate-400">Peak Day</p>
          <p className="mt-2 text-lg font-bold text-white">{stats.peak}</p>
        </div>
      </div>
    </section>
  );
}

export default Analytics;
