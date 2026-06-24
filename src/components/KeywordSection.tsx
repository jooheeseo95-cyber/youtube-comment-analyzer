"use client";

import { useState } from "react";
import KeywordChart from "./KeywordChart";
import KeywordCloud from "./KeywordCloud";
import type { Keyword } from "@/app/api/analyze/route";

interface KeywordSectionProps {
  keywords: Keyword[];
}

type View = "chart" | "cloud";

export default function KeywordSection({ keywords }: KeywordSectionProps) {
  const [view, setView] = useState<View>("chart");

  const topKeyword = keywords[0];

  return (
    <div className="space-y-4">
      {/* 상단: 1위 키워드 + 토글 */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        {topKeyword && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">핵심 키워드</span>
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-sm font-bold shadow-sm">
              # {topKeyword.word}
            </span>
          </div>
        )}
        <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-gray-50 p-0.5 gap-0.5">
          <button
            onClick={() => setView("chart")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              view === "chart"
                ? "bg-white shadow-sm text-gray-800"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            바 차트
          </button>
          <button
            onClick={() => setView("cloud")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              view === "cloud"
                ? "bg-white shadow-sm text-gray-800"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            워드클라우드
          </button>
        </div>
      </div>

      {/* 시각화 영역 */}
      <div className="min-h-[260px]">
        {view === "chart" ? (
          <KeywordChart keywords={keywords} />
        ) : (
          <KeywordCloud keywords={keywords} />
        )}
      </div>

      {/* 키워드 목록 (항상 표시) */}
      <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-100">
        {keywords.map((kw, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 font-medium"
          >
            <span className="text-gray-400">#{i + 1}</span>
            {kw.word}
            <span className="ml-1 text-gray-400">{kw.score}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
