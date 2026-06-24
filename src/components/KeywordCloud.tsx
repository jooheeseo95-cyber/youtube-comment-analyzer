"use client";

import type { Keyword } from "@/app/api/analyze/route";

interface KeywordCloudProps {
  keywords: Keyword[];
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  인물: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  주제: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  감정: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  장소: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  제품: { bg: "bg-pink-50", text: "text-pink-700", border: "border-pink-200" },
  기타: { bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200" },
};

function getFontSize(score: number, max: number): string {
  const ratio = score / max;
  if (ratio > 0.85) return "text-3xl";
  if (ratio > 0.65) return "text-2xl";
  if (ratio > 0.45) return "text-xl";
  if (ratio > 0.25) return "text-base";
  return "text-sm";
}

function getFontWeight(score: number, max: number): string {
  const ratio = score / max;
  if (ratio > 0.65) return "font-black";
  if (ratio > 0.35) return "font-bold";
  return "font-semibold";
}

export default function KeywordCloud({ keywords }: KeywordCloudProps) {
  if (keywords.length === 0) {
    return <p className="text-gray-400 text-sm text-center py-8">키워드가 없습니다.</p>;
  }

  const maxScore = Math.max(...keywords.map((k) => k.score));

  // 섞기: 큰 키워드가 중간에 오도록 배치
  const shuffled = [...keywords].sort((a, b) => {
    const order = [0, 2, 4, 6, 8, 7, 5, 3, 1];
    return (order.indexOf(keywords.indexOf(a)) ?? 99) - (order.indexOf(keywords.indexOf(b)) ?? 99);
  });

  return (
    <div className="flex flex-wrap justify-center items-center gap-3 p-4 min-h-[160px]">
      {shuffled.map((kw, i) => {
        const style = CATEGORY_STYLES[kw.category] ?? CATEGORY_STYLES["기타"];
        const fontSize = getFontSize(kw.score, maxScore);
        const weight = getFontWeight(kw.score, maxScore);
        const opacity = 0.5 + (kw.score / maxScore) * 0.5;

        return (
          <div
            key={i}
            className={`group relative px-4 py-2 rounded-2xl border cursor-default transition-all duration-200 hover:scale-110 hover:shadow-md ${style.bg} ${style.border}`}
            style={{ opacity }}
            title={`${kw.word} (중요도: ${kw.score}, 카테고리: ${kw.category})`}
          >
            <span className={`${fontSize} ${weight} ${style.text} leading-none`}>
              {kw.word}
            </span>
            {/* 호버 시 점수 표시 */}
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
              {kw.score}점
            </span>
          </div>
        );
      })}
    </div>
  );
}
