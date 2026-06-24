"use client";

interface KeywordBadgesProps {
  keywords: string[];
}

const BADGE_COLORS = [
  "bg-red-100 text-red-700 border-red-200",
  "bg-orange-100 text-orange-700 border-orange-200",
  "bg-amber-100 text-amber-700 border-amber-200",
  "bg-yellow-100 text-yellow-700 border-yellow-200",
  "bg-lime-100 text-lime-700 border-lime-200",
  "bg-emerald-100 text-emerald-700 border-emerald-200",
  "bg-teal-100 text-teal-700 border-teal-200",
  "bg-cyan-100 text-cyan-700 border-cyan-200",
  "bg-blue-100 text-blue-700 border-blue-200",
  "bg-violet-100 text-violet-700 border-violet-200",
];

export default function KeywordBadges({ keywords }: KeywordBadgesProps) {
  if (keywords.length === 0) {
    return <p className="text-gray-400 text-sm text-center py-4">키워드가 없습니다.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((keyword, index) => (
        <span
          key={index}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-transform hover:scale-105 ${BADGE_COLORS[index % BADGE_COLORS.length]}`}
        >
          <span className="text-xs font-bold opacity-60">#{index + 1}</span>
          {keyword}
        </span>
      ))}
    </div>
  );
}
