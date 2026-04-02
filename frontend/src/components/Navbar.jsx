import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/products", label: "Products" },
  { to: "/analytics", label: "Analytics" },
  { to: "/predict", label: "Predict" },
];

function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        <div className="font-display text-xl font-extrabold tracking-tight text-white md:text-2xl">
          Inventory<span className="text-brand-400">IQ</span>
        </div>
        <div className="flex gap-2 rounded-full border border-white/10 bg-white/5 p-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm font-semibold transition md:px-4 ${
                  isActive
                    ? "bg-brand-500 text-slate-950 shadow-lg shadow-brand-600/30"
                    : "text-slate-200 hover:bg-white/10"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
