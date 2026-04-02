function AlertBadge({ type }) {
  const map = {
    low_stock: "bg-rose-500/20 text-rose-200 border-rose-400/40",
    high_demand: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  };

  const label = type === "low_stock" ? "Low Stock" : "High Demand";

  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold ${map[type] || map.high_demand}`}>
      {label}
    </span>
  );
}

export default AlertBadge;
