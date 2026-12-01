import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  History,
  GitBranch,
  ShieldCheck,
  ChartNoAxesCombined,
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "New Decision", path: "/new-decision", icon: PlusCircle },
  { name: "Decision History", path: "/history", icon: History },
  { name: "Evidence Graph", path: "/evidence", icon: GitBranch },
  { name: "Audit Trail", path: "/audit", icon: ShieldCheck },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-slate-800 bg-[#0d1322] p-5">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-cyan-400">TrustChain AI</h1>
        <p className="mt-1 text-xs text-slate-500">
          Self-Auditing Decision Engine
        </p>
      </div>

      <nav className="space-y-2">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-cyan-500/10 text-cyan-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-slate-800 bg-slate-900 p-4">
        <p className="text-sm font-semibold text-white">Trust Engine</p>
        <p className="mt-1 text-xs text-slate-400">
          Evidence-driven AI decisions
        </p>
      </div>
    </aside>
  );
}