"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { Keyword } from "@/app/api/analyze/route";

interface KeywordChartProps {
  keywords: Keyword[];
}

const CATEGORY_COLORS: Record<string, string> = {
  인물: "#6366f1",
  주제: "#3b82f6",
  감정: "#f59e0b",
  장소: "#10b981",
  제품: "#ec4899",
  기타: "#94a3b8",
};

const CATEGORY_BG: Record<string, string> = {
  인물: "bg-indigo-100 text-indigo-700",
  주제: "bg-blue-100 text-blue-700",
  감정: "bg-amber-100 text-amber-700",
  장소: "bg-emerald-100 text-emerald-700",
  제품: "bg-pink-100 text-pink-700",
  기타: "bg-slate-100 text-slate-600",
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: { payload: Keyword; value: number }[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const kw = payload[0].payload;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-bold text-gray-800">{kw.word}</p>
      <p className="text-gray-500 mt-0.5">중요도: <span className="font-semibold text-gray-700">{kw.score}</span></p>
      <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BG[kw.category] ?? CATEGORY_BG["기타"]}`}>
        {kw.category}
      </span>
    </div>
  );
}

export default function KeywordChart({ keywords }: KeywordChartProps) {
  if (keywords.length === 0) {
    return <p className="text-gray-400 text-sm text-center py-8">키워드가 없습니다.</p>;
  }

  const sorted = [...keywords].sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-4">
      {/* 가로 바 차트 */}
      <ResponsiveContainer width="100%" height={sorted.length * 44 + 20}>
        <BarChart
          data={sorted}
          layout="vertical"
          margin={{ top: 4, right: 48, left: 8, bottom: 4 }}
          barCategoryGap="20%"
        >
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="word"
            width={80}
            tick={{ fontSize: 13, fill: "#374151", fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f1f5f9" }} />
          <Bar dataKey="score" radius={[0, 8, 8, 0]} label={{ position: "right", fontSize: 12, fill: "#6b7280" }}>
            {sorted.map((kw, i) => (
              <Cell
                key={i}
                fill={CATEGORY_COLORS[kw.category] ?? CATEGORY_COLORS["기타"]}
                opacity={1 - i * 0.06}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* 카테고리 범례 */}
      <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
        {Object.entries(CATEGORY_COLORS)
          .filter(([cat]) => sorted.some((k) => k.category === cat))
          .map(([cat, color]) => (
            <span key={cat} className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
              {cat}
            </span>
          ))}
      </div>
    </div>
  );
}
