"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface SentimentData {
  positive: number;
  negative: number;
  neutral: number;
}

interface SentimentChartProps {
  sentiment: SentimentData;
}

const COLORS = ["#22c55e", "#ef4444", "#94a3b8"];

const LABELS = {
  positive: "긍정",
  negative: "부정",
  neutral: "중립",
};

export default function SentimentChart({ sentiment }: SentimentChartProps) {
  const data = [
    { name: LABELS.positive, value: sentiment.positive, color: COLORS[0] },
    { name: LABELS.negative, value: sentiment.negative, color: COLORS[1] },
    { name: LABELS.neutral, value: sentiment.neutral, color: COLORS[2] },
  ].filter((d) => d.value > 0);

  const dominant =
    sentiment.positive >= sentiment.negative && sentiment.positive >= sentiment.neutral
      ? { label: "긍정적", color: "text-green-600", bg: "bg-green-50 border-green-200" }
      : sentiment.negative >= sentiment.positive && sentiment.negative >= sentiment.neutral
        ? { label: "부정적", color: "text-red-600", bg: "bg-red-50 border-red-200" }
        : { label: "중립적", color: "text-slate-600", bg: "bg-slate-50 border-slate-200" };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className={`px-4 py-2 rounded-full border text-sm font-semibold ${dominant.bg} ${dominant.color}`}>
        전반적으로 {dominant.label}인 댓글
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`${value}%`, ""]} />
          <Legend
            formatter={(value) => <span className="text-sm text-gray-600">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-3 gap-3 w-full">
        <StatBadge label="긍정" value={sentiment.positive} color="bg-green-100 text-green-700" />
        <StatBadge label="부정" value={sentiment.negative} color="bg-red-100 text-red-700" />
        <StatBadge label="중립" value={sentiment.neutral} color="bg-slate-100 text-slate-600" />
      </div>
    </div>
  );
}

function StatBadge({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`rounded-xl p-3 text-center ${color}`}>
      <div className="text-2xl font-bold">{value}%</div>
      <div className="text-xs font-medium mt-0.5">{label}</div>
    </div>
  );
}
