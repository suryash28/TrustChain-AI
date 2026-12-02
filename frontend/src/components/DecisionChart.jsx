
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const STATUS_CONFIG = [
  { key: "APPROVED", label: "Approved", color: "#C084FC" },
  { key: "REJECTED", label: "Rejected", color: "#6D4BC3" },
  { key: "PENDING", label: "Pending", color: "#A78BFA" },
  { key: "MANUAL_REVIEW", label: "Manual Review", color: "#8B5CF6" },
  {
    key: "REQUEST_MORE_INFORMATION",
    label: "Awaiting Info",
    color: "#9879D5",
  },
];

const tooltipStyle = {
  background: "#111827",
  border: "1px solid #55417D",
  borderRadius: "8px",
  color: "#fff",
  fontSize: "14px",
};

export default function DecisionChart({ decisions = [] }) {
  const counts = decisions.reduce((result, item) => {
    const status = (item.status || "PENDING").toUpperCase();
    result[status] = (result[status] || 0) + 1;
    return result;
  }, {});

  const data = STATUS_CONFIG.map((item) => ({
    status: item.label,
    count: counts[item.key] || 0,
    color: item.color,
  }));

  const pieData = data.filter((item) => item.count > 0);

  const total = pieData.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-5">
      {/* Bar Chart */}
      <section className="min-w-0 rounded-xl border border-violet-500/15 bg-[#172235] p-5 lg:col-span-3">
        <h2 className="text-lg font-semibold text-white">
          Decision Distribution
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Actual decisions grouped by current status
        </p>

        <div className="mt-5 h-72 w-full">
          {decisions.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No decision data available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 10, right: 5, left: -10, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#34415A"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="status"
                  stroke="#94A3B8"
                  tick={{ fontSize: 12 }}
                  interval={0}
                />

                <YAxis
                  stroke="#94A3B8"
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Bar
                  dataKey="count"
                  name="Decisions"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={48}
                >
                  {data.map((item) => (
                    <Cell key={item.status} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Donut Chart */}
      <section className="min-w-0 rounded-xl border border-violet-500/15 bg-[#172235] p-5 lg:col-span-2">
        <h2 className="text-lg font-semibold text-white">
          Decision Status
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Share of total decisions
        </p>

        {decisions.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-slate-400">
            No decision data available yet.
          </div>
        ) : (
          <>
            <div className="relative mt-3 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius="57%"
                    outerRadius="83%"
                    paddingAngle={3}
                    stroke="none"
                  >
                    {pieData.map((item) => (
                      <Cell
                        key={item.status}
                        fill={item.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-white">
                  {total}
                </span>
                <span className="text-sm text-slate-400">
                  Decisions
                </span>
              </div>
            </div>

            <div className="mt-2 space-y-2.5">
              {pieData.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-300">
                      {item.status}
                    </span>
                  </div>

                  <span className="text-slate-400">
                    {item.count} ({((item.count / total) * 100).toFixed(1)}%)
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
