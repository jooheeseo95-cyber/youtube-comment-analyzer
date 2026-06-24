"use client";

import { useState } from "react";
import VideoInput from "@/components/VideoInput";
import SentimentChart from "@/components/SentimentChart";
import KeywordSection from "@/components/KeywordSection";
import ToxicList from "@/components/ToxicList";
import LoadingSteps from "@/components/LoadingSteps";
import type { AnalysisResult } from "@/app/api/analyze/route";

interface CommentsResponse {
  videoId: string;
  videoTitle: string;
  totalCommentCount: number;
  fetchedCount: number;
  comments: { id: string; text: string; authorName: string; likeCount: number; publishedAt: string }[];
  error?: string;
}

interface FullResult extends AnalysisResult {
  videoTitle: string;
  totalCommentCount: number;
}

type LoadingStep = "comments" | "analyzing";

export default function Home() {
  const [loadingStep, setLoadingStep] = useState<LoadingStep | null>(null);
  const [result, setResult] = useState<FullResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (input: string) => {
    setError(null);
    setResult(null);
    setLoadingStep("comments");

    try {
      const commentsRes = await fetch(`/api/comments?videoId=${encodeURIComponent(input)}`);
      const commentsData: CommentsResponse = await commentsRes.json();

      if (!commentsRes.ok || commentsData.error) {
        throw new Error(commentsData.error ?? "댓글을 불러올 수 없습니다.");
      }
      if (commentsData.comments.length === 0) {
        throw new Error("이 영상에는 댓글이 없습니다.");
      }

      setLoadingStep("analyzing");
      const commentTexts = commentsData.comments.map((c) => c.text);

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comments: commentTexts }),
      });

      const analyzeData: AnalysisResult & { error?: string } = await analyzeRes.json();

      if (!analyzeRes.ok || analyzeData.error) {
        throw new Error(analyzeData.error ?? "분석 중 오류가 발생했습니다.");
      }

      setResult({
        ...analyzeData,
        videoTitle: commentsData.videoTitle,
        totalCommentCount: commentsData.totalCommentCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoadingStep(null);
    }
  };

  const dominantSentiment = result
    ? result.sentiment.positive >= result.sentiment.negative &&
      result.sentiment.positive >= result.sentiment.neutral
      ? { label: "긍정적", color: "text-green-600", bg: "bg-green-50", border: "border-green-200" }
      : result.sentiment.negative >= result.sentiment.positive &&
        result.sentiment.negative >= result.sentiment.neutral
      ? { label: "부정적", color: "text-red-500", bg: "bg-red-50", border: "border-red-200" }
      : { label: "중립적", color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200" }
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      {/* 헤더 */}
      <header className="bg-white/80 backdrop-blur border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shadow">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">유튜브 댓글 분석기</h1>
              <p className="text-[11px] text-gray-400 mt-0.5">AI 기반 감정·키워드·악성 댓글 분석</p>
            </div>
          </div>
          {result && (
            <button
              onClick={() => { setResult(null); setError(null); }}
              className="text-xs text-gray-400 hover:text-gray-600 transition flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              새로 분석
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* 입력 섹션 */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm font-medium text-gray-500 mb-3">YouTube URL 또는 영상 ID 입력</p>
          <VideoInput onAnalyze={handleAnalyze} isLoading={loadingStep !== null} />
          <p className="text-xs text-gray-400 mt-2.5">
            예시: https://www.youtube.com/watch?v=dQw4w9WgXcQ &nbsp;·&nbsp; dQw4w9WgXcQ
          </p>
        </section>

        {/* 로딩 */}
        {loadingStep && (
          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <LoadingSteps step={loadingStep} />
          </section>
        )}

        {/* 에러 */}
        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl">
            <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-700">오류가 발생했습니다</p>
              <p className="text-sm text-red-600 mt-0.5">{error}</p>
              {(error.includes("연결이 끊어") || error.includes("시간이 초과")) && (
                <p className="text-xs text-red-400 mt-2">네트워크 문제일 수 있습니다. 위 입력창에서 동일한 URL을 다시 입력해 재시도해 주세요.</p>
              )}
            </div>
          </div>
        )}

        {/* 결과 대시보드 */}
        {result && dominantSentiment && (
          <div className="space-y-5">
            {/* 영상 제목 배너 */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-400 font-medium">분석 완료</p>
                <p className="text-base font-semibold text-gray-800 mt-0.5 truncate">{result.videoTitle}</p>
              </div>
            </div>

            {/* 지표 요약 행 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard
                label="전체 댓글"
                value={result.totalCommentCount.toLocaleString()}
                unit="개"
                color="bg-blue-50 border-blue-100"
                textColor="text-blue-700"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                }
              />
              <MetricCard
                label="AI 분석"
                value={result.totalAnalyzed.toLocaleString()}
                unit="개"
                color="bg-indigo-50 border-indigo-100"
                textColor="text-indigo-700"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                }
              />
              <MetricCard
                label="전반 분위기"
                value={dominantSentiment.label}
                unit=""
                color={`${dominantSentiment.bg} ${dominantSentiment.border}`}
                textColor={dominantSentiment.color}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
              />
              <MetricCard
                label="악성 댓글"
                value={result.toxicComments.length.toString()}
                unit="건"
                color={result.toxicComments.length > 0 ? "bg-red-50 border-red-100" : "bg-green-50 border-green-100"}
                textColor={result.toxicComments.length > 0 ? "text-red-600" : "text-green-600"}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                }
              />
            </div>

            {/* AI 요약 풀너비 */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <SectionTitle icon={
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              } title="AI 댓글 요약" />
              <p className="text-sm text-gray-700 leading-relaxed">{result.summary}</p>
            </div>

            {/* 키워드 시각화 풀너비 */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <SectionTitle icon={
                <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                </svg>
              } title="핵심 키워드 분석" />
              <KeywordSection keywords={result.keywords} />
            </div>

            {/* 감정 분석 + 악성 댓글 2컬럼 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <SectionTitle icon={
                  <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                } title="감정 분석" />
                <SentimentChart sentiment={result.sentiment} />
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <SectionTitle icon={
                  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                } title="악성 댓글 탐지" />
                <ToxicList toxicComments={result.toxicComments} />
              </div>
            </div>
          </div>
        )}

        {/* 초기 안내 */}
        {!loadingStep && !result && !error && (
          <section className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-red-100 to-indigo-100 flex items-center justify-center">
              <svg className="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="text-xl font-semibold text-gray-600">YouTube URL을 입력하고 분석을 시작하세요</p>
            <p className="text-sm text-gray-400 mt-2 max-w-md mx-auto">
              최대 200개 댓글을 AI로 자동 분석합니다. 감정 비율, 핵심 키워드 시각화, 악성 댓글 탐지까지 한 번에 확인하세요.
            </p>
            <div className="flex justify-center gap-6 mt-8 text-sm text-gray-400">
              <FeaturePill text="감정 분석" />
              <FeaturePill text="키워드 바 차트" />
              <FeaturePill text="워드클라우드" />
              <FeaturePill text="악성 탐지" />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
      {icon}
      {title}
    </h3>
  );
}

function MetricCard({
  label, value, unit, color, textColor, icon,
}: {
  label: string;
  value: string;
  unit: string;
  color: string;
  textColor: string;
  icon: React.ReactNode;
}) {
  return (
    <div className={`rounded-2xl border p-4 ${color}`}>
      <div className={`${textColor} mb-2`}>{icon}</div>
      <p className={`text-2xl font-black ${textColor} leading-none`}>
        {value}
        {unit && <span className="text-base font-semibold ml-0.5">{unit}</span>}
      </p>
      <p className="text-xs text-gray-500 mt-1.5">{label}</p>
    </div>
  );
}

function FeaturePill({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-medium text-gray-500">
      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
      {text}
    </span>
  );
}
