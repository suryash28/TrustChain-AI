import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import NewDecision from "./pages/NewDecision";
import DecisionHistory from "./pages/DecisionHistory";

function Placeholder({ title }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#111a2b] p-8">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm text-slate-400">
        This module will be implemented in the upcoming development phase.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Sidebar />

      <main className="ml-64 min-h-screen p-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new-decision" element={<NewDecision />} />
          <Route path="/history" element={<DecisionHistory />} />
          <Route path="/evidence" element={<Placeholder title="Evidence Graph" />} />
          <Route path="/audit" element={<Placeholder title="Audit Trail" />} />
          <Route path="/analytics" element={<Placeholder title="Analytics" />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}