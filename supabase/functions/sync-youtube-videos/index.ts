import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
const YOUTUBE_CHANNEL_ID = "UCOfN8RocOxUmvEBoaBIi18g";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  publishedAt: string;
}

async function fetchYouTubeVideos(): Promise<YouTubeVideo[]> {
  const url =
    `https://www.googleapis.com/youtube/v3/search?` +
    `key=${YOUTUBE_API_KEY}&` +
    `channelId=${YOUTUBE_CHANNEL_ID}&` +
    `part=snippet&` +
    `order=date&` +
    `maxResults=10&` +
    `type=video`;

  console.log("Fetching from YouTube API...");

  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json();
    console.error("YouTube API Error:", response.status, errorData);
    throw new Error(
      `YouTube API Error: ${response.status} - ${errorData.error?.message || "Unknown error"}`
    );
  }

  const data = await response.json();

  if (!data.items || data.items.length === 0) {
    console.warn("No videos found from YouTube API");
    return [];
  }

  return data.items.map((item: any) => ({
    id: item.id.videoId,
    title: item.snippet.title,
    description: item.snippet.description,
    thumbnailUrl: `https://img.youtube.com/vi/${item.id.videoId}/maxresdefault.jpg`,
    videoUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    publishedAt: item.snippet.publishedAt,
  }));
}

serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      status: 200,
      headers: corsHeaders,
    });
  }

  if (req.method !== "GET" && req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    if (!YOUTUBE_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing required environment variables");
    }

    console.log("🎬 Starting YouTube video sync...");

    // Fetch videos from YouTube API
    const videos = await fetchYouTubeVideos();
    console.log(`✅ Fetched ${videos.length} videos from YouTube API`);

    if (videos.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "No videos found from YouTube API",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Initialize Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Upsert videos into spfc_latest_videos table
    let upsertedCount = 0;
    const errors: string[] = [];

    for (const video of videos) {
      try {
        const { error } = await supabase
          .from("spfc_latest_videos")
          .upsert(
            {
              video_id: video.id,
              title: video.title,
              description: video.description,
              thumbnail_url: video.thumbnailUrl,
              youtube_url: video.videoUrl,
              published_at: video.publishedAt,
              channel_title: "Stretford Paddock FC",
              channel_id: YOUTUBE_CHANNEL_ID,
              fetched_at: new Date().toISOString(),
            },
            { onConflict: "video_id" }
          );

        if (error) {
          errors.push(`Video ${video.id}: ${error.message}`);
          console.error(`❌ Error upserting video ${video.id}:`, error);
        } else {
          upsertedCount++;
          console.log(`✅ Upserted: ${video.title}`);
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Unknown error";
        errors.push(`Video ${video.id}: ${errMsg}`);
        console.error(`❌ Error processing video ${video.id}:`, err);
      }
    }

    console.log(
      `📊 Sync complete: ${upsertedCount} videos upserted, ${errors.length} errors`
    );

    return new Response(
      JSON.stringify({
        success: true,
        message: `Synced ${upsertedCount} YouTube videos`,
        videosFound: videos.length,
        videosUpserted: upsertedCount,
        errors: errors.length > 0 ? errors : null,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("❌ Error syncing YouTube videos:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
