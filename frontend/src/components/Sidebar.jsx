
import { NavLink, Link } from "react-router-dom";

import {
  Home,
  LayoutDashboard,
  PlusCircle,
  History,
  GitBranch,
  Upload,
  ShieldCheck,
  ChartNoAxesCombined,
  MessageSquare,
} from "lucide-react";

const links = [
  { name: "Home", path: "/", icon: Home },
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "New Decision", path: "/new-decision", icon: PlusCircle },
  { name: "Decision History", path: "/history", icon: History },
  { name: "Evidence Upload", path: "/evidence-upload", icon: Upload },
  { name: "Evidence Graph", path: "/evidence", icon: GitBranch },
  { name: "Audit Trail", path: "/audit", icon: ShieldCheck },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { name: "Human Feedback", path: "/feedback", icon: MessageSquare },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-64 flex-col border-r border-slate-800/80 bg-[#0d1322] p-5">
      <Link to="/" className="mb-8 block">
        <h1 className="text-2xl font-bold tracking-tight text-violet-400">
          TrustChain AI
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Self-Auditing Decision Engine
        </p>
      </Link>

      <nav className="space-y-2">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg border px-4 py-3.5 text-base font-medium transition duration-200 ${
                isActive
                  ? "border-violet-500/20 bg-violet-500/15 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.08)]"
                  : "border-transparent text-slate-400 hover:border-slate-700 hover:bg-slate-800/70 hover:text-white"
              }`
            }
          >
            <Icon size={20} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-violet-500/20 bg-[#172235] p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck size={20} className="text-violet-400" />
          <p className="text-base font-semibold text-white">Trust Engine</p>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Evidence-driven AI decisions
        </p>
      </div>
    </aside>
  );
}
