import { NextRequest, NextResponse } from "next/server";

interface YouTubeComment {
  id: string;
  text: string;
  authorName: string;
  likeCount: number;
  publishedAt: string;
}

interface YouTubeApiItem {
  snippet: {
    topLevelComment: {
      snippet: {
        textDisplay: string;
        authorDisplayName: string;
        likeCount: number;
        publishedAt: string;
      };
    };
  };
}

interface YouTubeVideoItem {
  snippet: {
    title: string;
  };
  statistics: {
    commentCount?: string;
  };
}

function extractVideoId(input: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const input = searchParams.get("videoId");

  if (!input) {
    return NextResponse.json({ error: "videoId 파라미터가 필요합니다." }, { status: 400 });
  }

  const videoId = extractVideoId(input);
  if (!videoId) {
    return NextResponse.json({ error: "유효하지 않은 YouTube URL 또는 영상 ID입니다." }, { status: 400 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "서버 설정 오류: YouTube API 키가 없습니다." }, { status: 500 });
  }

  try {
    // 영상 정보 가져오기
    const videoRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${apiKey}`
    );
    const videoData = await videoRes.json();

    if (!videoData.items || videoData.items.length === 0) {
      return NextResponse.json({ error: "영상을 찾을 수 없습니다." }, { status: 404 });
    }

    const videoItem: YouTubeVideoItem = videoData.items[0];
    const videoTitle = videoItem.snippet.title;
    const totalCommentCount = parseInt(videoItem.statistics.commentCount ?? "0", 10);

    // 댓글 수집 (최대 200개, 2페이지)
    const comments: YouTubeComment[] = [];
    let pageToken: string | undefined = undefined;
    let page = 0;
    const maxPages = 2;

    while (page < maxPages) {
      const url = new URL("https://www.googleapis.com/youtube/v3/commentThreads");
      url.searchParams.set("part", "snippet");
      url.searchParams.set("videoId", videoId);
      url.searchParams.set("maxResults", "100");
      url.searchParams.set("order", "relevance");
      url.searchParams.set("key", apiKey);
      if (pageToken) url.searchParams.set("pageToken", pageToken);

      const res = await fetch(url.toString());
      const data = await res.json();

      if (data.error) {
        return NextResponse.json(
          { error: `YouTube API 오류: ${data.error.message}` },
          { status: data.error.code ?? 400 }
        );
      }

      if (!data.items) break;

      for (const item of data.items as YouTubeApiItem[]) {
        const s = item.snippet.topLevelComment.snippet;
        comments.push({
          id: comments.length.toString(),
          text: s.textDisplay.replace(/<[^>]*>/g, ""),
          authorName: s.authorDisplayName,
          likeCount: s.likeCount,
          publishedAt: s.publishedAt,
        });
      }

      pageToken = data.nextPageToken;
      if (!pageToken) break;
      page++;
    }

    return NextResponse.json({
      videoId,
      videoTitle,
      totalCommentCount,
      fetchedCount: comments.length,
      comments,
    });
  } catch (err) {
    console.error("YouTube API 요청 실패:", err);
    return NextResponse.json({ error: "댓글 수집 중 오류가 발생했습니다." }, { status: 500 });
  }
}
