import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const data = [
  { day: "Mon", decisions: 12 },
  { day: "Tue", decisions: 19 },
  { day: "Wed", decisions: 15 },
  { day: "Thu", decisions: 24 },
  { day: "Fri", decisions: 18 },
  { day: "Sat", decisions: 28 },
  { day: "Sun", decisions: 21 },
];

export default function DecisionChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke="#263247" strokeDasharray="3 3" />
          <XAxis dataKey="day" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip
            contentStyle={{
              background: "#111a2b",
              border: "1px solid #334155",
              color: "#fff",
            }}
          />
          <Bar dataKey="decisions" fill="#22d3ee" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}