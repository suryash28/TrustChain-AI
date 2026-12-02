
const CARD_STYLES = {
  "Total Decisions": {
    icon: "text-violet-400",
    border: "border-violet-500/30",
  },
  Approved: {
    icon: "text-emerald-400",
    border: "border-emerald-500/15",
  },
  Rejected: {
    icon: "text-red-400",
    border: "border-red-500/15",
  },
  "Awaiting Action": {
    icon: "text-amber-400",
    border: "border-amber-500/20",
  },
};

export default function StatCard({ title, value, subtitle, icon: Icon }) {
  const style = CARD_STYLES[title] || {
    icon: "text-violet-400",
    border: "border-slate-700",
  };

  return (
    <div
      className={`rounded-xl border bg-[#172235] p-5 transition duration-200 hover:border-violet-400/30 ${style.border}`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[15px] font-medium text-slate-300">{title}</p>
        {Icon && <Icon size={22} className={`shrink-0 ${style.icon}`} />}
      </div>

      <h2 className="mt-4 text-3xl font-bold text-white">{value}</h2>

      <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
    </div>
  );
}
