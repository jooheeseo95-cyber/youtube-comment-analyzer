import { NextRequest, NextResponse } from "next/server";
import https from "node:https";

export interface Keyword {
  word: string;
  score: number;
  category: string;
}

export interface AnalysisResult {
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  summary: string;
  keywords: Keyword[];
  toxicComments: {
    text: string;
    reason: string;
  }[];
  totalAnalyzed: number;
}

// Node.js 내장 https 모듈로 직접 호출 — undici/fetch 연결 끊김 문제 우회
function callOpenAI(apiKey: string, messages: { role: string; content: string }[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.3,
      response_format: { type: "json_object" },
      max_tokens: 1500,
    });

    const options: https.RequestOptions = {
      hostname: "api.openai.com",
      port: 443,
      path: "/v1/chat/completions",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
        "Content-Length": Buffer.byteLength(body),
        "Connection": "keep-alive",
      },
      agent: new https.Agent({ keepAlive: true }),
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.setEncoding("utf8");
      res.on("data", (chunk: string) => { data += chunk; });
      res.on("end", () => {
        if ((res.statusCode ?? 0) >= 400) {
          reject(new Error(`OpenAI HTTP ${res.statusCode}: ${data}`));
        } else {
          resolve(data);
        }
      });
    });

    req.setTimeout(90_000, () => {
      req.destroy(new Error("OpenAI 요청 시간 초과 (90s)"));
    });

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "서버 설정 오류: OpenAI API 키가 없습니다." }, { status: 500 });
  }

  let body: { comments: string[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 본문을 파싱할 수 없습니다." }, { status: 400 });
  }

  const { comments } = body;
  if (!Array.isArray(comments) || comments.length === 0) {
    return NextResponse.json({ error: "분석할 댓글이 없습니다." }, { status: 400 });
  }

  // 최대 50개, 댓글당 120자로 제한
  const MAX_COMMENTS = 50;
  const MAX_CHARS = 120;
  const sampleComments = comments
    .slice(0, MAX_COMMENTS)
    .map((c) => c.slice(0, MAX_CHARS).replace(/\n+/g, " ").trim())
    .filter(Boolean);

  const commentText = sampleComments.map((c, i) => `[${i + 1}] ${c}`).join("\n");

  const systemPrompt = `당신은 유튜브 댓글 분석 전문가입니다. 반드시 아래 JSON 형식으로만 응답하세요.

{
  "sentiment": {"positive": <0-100>, "negative": <0-100>, "neutral": <0-100>},
  "summary": "<3~5문장 요약>",
  "keywords": [
    {"word": "<키워드>", "score": <1-100>, "category": "<인물|주제|감정|장소|제품|기타>"},
    최대 12개
  ],
  "toxicComments": [
    {"text": "<원문>", "reason": "<이유>"}
  ]
}

규칙: sentiment 합=100, 1위 키워드 score=100, 한국어로 작성.`;

  const userPrompt = `댓글 ${sampleComments.length}개를 분석해주세요:\n\n${commentText}`;

  try {
    const raw = await callOpenAI(apiKey, [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ]);

    const json = JSON.parse(raw) as { choices: { message: { content: string } }[] };
    const content = json.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content) as Partial<AnalysisResult & { keywords: (Keyword | string)[] }>;

    // sentiment 보정
    if (parsed.sentiment) {
      const { positive = 0, negative = 0 } = parsed.sentiment;
      parsed.sentiment.neutral = 100 - positive - negative;
    }

    // keywords 형식 보정
    const keywords: Keyword[] = Array.isArray(parsed.keywords)
      ? parsed.keywords.map((k, i) =>
          typeof k === "string"
            ? { word: k, score: Math.max(10, 100 - i * 10), category: "기타" }
            : k
        )
      : [];

    const result: AnalysisResult = {
      sentiment: parsed.sentiment ?? { positive: 0, negative: 0, neutral: 100 },
      summary: parsed.summary ?? "요약을 생성할 수 없습니다.",
      keywords,
      toxicComments: parsed.toxicComments ?? [],
      totalAnalyzed: sampleComments.length,
    };

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("OpenAI API 오류:", message);

    if (message.includes("시간 초과") || message.includes("timeout")) {
      return NextResponse.json(
        { error: "AI 분석 시간이 초과되었습니다. 잠시 후 다시 시도해주세요." },
        { status: 504 }
      );
    }
    return NextResponse.json(
      { error: `분석 오류: ${message.slice(0, 120)}` },
      { status: 500 }
    );
  }
}
