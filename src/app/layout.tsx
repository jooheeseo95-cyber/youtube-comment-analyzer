import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "유튜브 댓글 분석기",
  description: "AI로 유튜브 영상의 댓글을 분석합니다. 감정 분석, 요약, 키워드 추출, 악성 댓글 탐지.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50">
        {children}
      </body>
    </html>
  );
}
