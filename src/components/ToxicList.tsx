"use client";

import { useState } from "react";

interface ToxicComment {
  text: string;
  reason: string;
}

interface ToxicListProps {
  toxicComments: ToxicComment[];
}

export default function ToxicList({ toxicComments }: ToxicListProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  if (toxicComments.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
          <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <p className="font-semibold text-green-700">악성 댓글이 발견되지 않았습니다</p>
          <p className="text-sm text-gray-400 mt-1">건강한 댓글 환경입니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-700 text-xs font-bold">
          {toxicComments.length}
        </span>
        <span className="text-sm text-gray-500">건의 의심 댓글이 발견되었습니다</span>
      </div>
      {toxicComments.map((comment, index) => (
        <div key={index} className="rounded-xl border border-red-100 bg-red-50 overflow-hidden">
          <button
            className="w-full text-left px-4 py-3 flex items-start gap-3"
            onClick={() => setExpanded(expanded === index ? null : index)}
          >
            <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-red-200 flex items-center justify-center">
              <svg className="w-3 h-3 text-red-700" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-red-800 font-medium line-clamp-2">{comment.text}</p>
            </div>
            <svg
              className={`w-4 h-4 text-red-400 flex-shrink-0 mt-0.5 transition-transform ${expanded === index ? "rotate-180" : ""}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expanded === index && (
            <div className="px-4 pb-3 pt-0 border-t border-red-100">
              <p className="text-xs text-red-600 font-medium">분류 이유</p>
              <p className="text-sm text-red-700 mt-1">{comment.reason}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
