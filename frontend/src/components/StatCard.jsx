const colorMap = {
  blue: "border-sky-400",
  green: "border-emerald-400",
  red: "border-rose-400",
  amber: "border-amber-400",
};

function StatCard({ title, value, subtitle, color = "blue" }) {
  return (
    <div className={`glass-card border-l-4 ${colorMap[color] || colorMap.blue} p-5`}>
      <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">{title}</p>
      <p className="mt-2 font-display text-3xl font-extrabold text-white">{value}</p>
      {subtitle ? <p className="mt-2 text-sm text-slate-300">{subtitle}</p> : null}
    </div>
  );
}

export default StatCard;
