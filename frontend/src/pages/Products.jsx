import { useEffect, useState } from "react";

import { createProduct, getProducts, updateStock } from "../api/client";
import LoadingSpinner from "../components/LoadingSpinner";

const initialForm = { name: "", category: "", stock: 0 };

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [stockDraft, setStockDraft] = useState(0);

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message || "Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    const optimistic = {
      _id: `temp-${Date.now()}`,
      ...form,
      stock: Number(form.stock),
    };
    setProducts((prev) => [optimistic, ...prev]);

    try {
      const created = await createProduct({ ...form, stock: Number(form.stock) });
      setProducts((prev) => [created, ...prev.filter((item) => item._id !== optimistic._id)]);
      setForm(initialForm);
    } catch (err) {
      setProducts((prev) => prev.filter((item) => item._id !== optimistic._id));
      setError(err.message || "Failed to create product");
    }
  };

  const saveStock = async (id) => {
    setError("");
    const nextStock = Number(stockDraft);
    const before = products;
    setProducts((prev) => prev.map((item) => (item._id === id ? { ...item, stock: nextStock } : item)));
    setEditingId("");

    try {
      const updated = await updateStock(id, nextStock);
      setProducts((prev) => prev.map((item) => (item._id === id ? updated : item)));
    } catch (err) {
      setProducts(before);
      setError(err.message || "Failed to update stock");
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <section className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">Products</h1>
      {error ? <div className="glass-card border border-rose-300/30 bg-rose-500/10 p-4 text-rose-100">{error}</div> : null}

      <form onSubmit={handleCreate} className="glass-card grid grid-cols-1 gap-3 p-4 md:grid-cols-4">
        <input
          className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-white outline-none focus:border-brand-400"
          placeholder="Product name"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
        <input
          className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-white outline-none focus:border-brand-400"
          placeholder="Category"
          value={form.category}
          onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
          required
        />
        <input
          className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-white outline-none focus:border-brand-400"
          type="number"
          min="0"
          placeholder="Stock"
          value={form.stock}
          onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
          required
        />
        <button className="rounded-xl bg-brand-500 px-3 py-2 font-semibold text-slate-950 transition hover:bg-brand-400">Add Product</button>
      </form>

      {products.length === 0 ? (
        <div className="glass-card p-6 text-slate-300">No products yet. Add your first product to begin tracking inventory.</div>
      ) : (
        <div className="glass-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id} className="border-t border-white/10 text-slate-100">
                  <td className="px-5 py-3">{product.name}</td>
                  <td className="px-5 py-3">{product.category}</td>
                  <td className="px-5 py-3">
                    {editingId === product._id ? (
                      <input
                        type="number"
                        min="0"
                        value={stockDraft}
                        onChange={(e) => setStockDraft(e.target.value)}
                        className="w-24 rounded-md border border-white/10 bg-slate-900/60 px-2 py-1"
                      />
                    ) : (
                      product.stock
                    )}
                  </td>
                  <td className="px-5 py-3">
                    {editingId === product._id ? (
                      <button
                        onClick={() => saveStock(product._id)}
                        className="rounded-md bg-emerald-500 px-3 py-1 font-semibold text-slate-900"
                      >
                        Save
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(product._id);
                          setStockDraft(product.stock);
                        }}
                        className="rounded-md bg-white/10 px-3 py-1 font-semibold text-slate-100 hover:bg-white/20"
                      >
                        Edit Stock
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Products;
