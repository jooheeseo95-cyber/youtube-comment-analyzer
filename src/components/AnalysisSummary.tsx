"use client";

interface AnalysisSummaryProps {
  summary: string;
  totalAnalyzed: number;
  totalCommentCount: number;
  videoTitle: string;
}

export default function AnalysisSummary({
  summary,
  totalAnalyzed,
  totalCommentCount,
  videoTitle,
}: AnalysisSummaryProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-blue-500 uppercase tracking-wide">분석 영상</p>
          <p className="text-sm font-medium text-blue-800 mt-0.5 line-clamp-2">{videoTitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="text-center p-3 bg-gray-50 rounded-xl border border-gray-100">
          <p className="text-2xl font-bold text-gray-800">{totalCommentCount.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-0.5">전체 댓글 수</p>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-xl border border-gray-100">
          <p className="text-2xl font-bold text-gray-800">{totalAnalyzed.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-0.5">AI 분석 댓글 수</p>
        </div>
      </div>

      <div className="p-4 bg-white rounded-xl border border-gray-200">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">AI 요약</p>
        <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
      </div>
    </div>
  );
}
