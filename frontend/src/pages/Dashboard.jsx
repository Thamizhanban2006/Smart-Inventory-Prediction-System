import { useEffect, useMemo, useState } from "react";

import { getAlerts, getProducts } from "../api/client";
import AlertBadge from "../components/AlertBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import StatCard from "../components/StatCard";

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [p, a] = await Promise.all([getProducts(), getAlerts()]);
        setProducts(p);
        setAlerts(a);
      } catch (err) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const categoryCount = useMemo(() => {
    return new Set(products.map((item) => item.category)).size;
  }, [products]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <section className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">Inventory Command Center</h1>
      {error ? (
        <div className="glass-card border border-rose-300/30 bg-rose-500/10 p-4 text-rose-100">{error}</div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard title="Total Products" value={products.length} subtitle="All listed SKUs" color="blue" />
        <StatCard
          title="Low Stock Alerts"
          value={alerts.length}
          subtitle={alerts.length > 0 ? "Action required" : "Inventory is healthy"}
          color={alerts.length > 0 ? "red" : "green"}
        />
        <StatCard title="Total Categories" value={categoryCount} subtitle="Diverse stock groups" color="amber" />
      </div>

      <div className="glass-card overflow-hidden">
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="font-display text-xl font-bold text-white">Demand Alerts</h2>
        </div>
        {alerts.length === 0 ? (
          <p className="px-5 py-6 text-slate-300">No active alerts. Predicted demand is currently covered by available stock.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-slate-300">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Current Stock</th>
                  <th className="px-5 py-3">Predicted Demand</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((item) => (
                  <tr key={item.product_id} className="border-t border-white/10 text-slate-100">
                    <td className="px-5 py-3">{item.product_name}</td>
                    <td className="px-5 py-3">{item.current_stock}</td>
                    <td className="px-5 py-3">{item.predicted_demand}</td>
                    <td className="px-5 py-3">
                      <AlertBadge type="high_demand" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default Dashboard;
