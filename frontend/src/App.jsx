
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import LandingPage from "./pages/LandingPage";

import Dashboard from "./pages/Dashboard";
import NewDecision from "./pages/NewDecision";
import DecisionHistory from "./pages/DecisionHistory";
import EvidenceGraph from "./pages/EvidenceGraph";
import EvidenceUpload from "./pages/EvidenceUpload";
import AuditTrail from "./pages/AuditTrail";
import Feedback from "./pages/Feedback";
import Analytics from "./pages/Analytics";

function WorkspaceLayout() {
  return (
    <div className="min-h-screen bg-[#090d18]">
      <Sidebar />
      <main className="ml-64 min-h-screen p-8">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/new-decision" element={<NewDecision />} />
          <Route path="/history" element={<DecisionHistory />} />
          <Route path="/evidence" element={<EvidenceGraph />} />
          <Route path="/evidence-upload" element={<EvidenceUpload />} />
          <Route path="/audit" element={<AuditTrail />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/analytics" element={<Analytics />} />

          {/* Keep old dashboard URL working */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/*" element={<WorkspaceLayout />} />
      </Routes>
    </BrowserRouter>
  );
}
