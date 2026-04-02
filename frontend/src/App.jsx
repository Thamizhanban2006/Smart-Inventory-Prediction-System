import { Navigate, Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Analytics from "./pages/Analytics";
import Dashboard from "./pages/Dashboard";
import Predict from "./pages/Predict";
import Products from "./pages/Products";

function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
