"use client";

interface LoadingStepsProps {
  step: "comments" | "analyzing";
}

export default function LoadingSteps({ step }: LoadingStepsProps) {
  const steps = [
    {
      id: "comments",
      label: "댓글 수집 중",
      description: "YouTube에서 댓글을 가져오는 중입니다...",
    },
    {
      id: "analyzing",
      label: "AI 분석 중",
      description: "OpenAI가 댓글을 분석하는 중입니다...",
    },
  ];

  const currentIndex = steps.findIndex((s) => s.id === step);

  return (
    <div className="flex flex-col items-center gap-8 py-12">
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
          <svg className="w-10 h-10 text-red-500 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center gap-4">
            <div className="flex flex-col items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  i < currentIndex
                    ? "bg-green-500 text-white"
                    : i === currentIndex
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-gray-200 text-gray-400"
                }`}
              >
                {i < currentIndex ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <div className="text-center">
                <p className={`text-sm font-semibold ${i === currentIndex ? "text-red-600" : i < currentIndex ? "text-green-600" : "text-gray-400"}`}>
                  {s.label}
                </p>
              </div>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-16 h-0.5 mb-6 ${i < currentIndex ? "bg-green-400" : "bg-gray-200"}`} />
            )}
          </div>
        ))}
      </div>

      <p className="text-sm text-gray-500 animate-pulse">
        {steps[currentIndex]?.description}
      </p>
    </div>
  );
}
