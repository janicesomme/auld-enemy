
import React, { useState, useEffect } from 'react';
import { Play } from 'lucide-react';
import { ExternalLinkDiv } from '@/lib/external-link-utils';
import { supabase } from '@/integrations/supabase/client';

interface Video {
  title: string;
  url: string;
  thumbnail: string;
}

interface DatabaseVideo {
  video_id: string;
  title: string;
  youtube_url: string;
  thumbnail_url: string;
}

export function YouTubeVideoList() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadYouTubeVideos();
  }, []);

  const loadYouTubeVideos = async () => {
    try {
      setError(null);

      // Fetch videos from Supabase cache (synced weekly from YouTube API)
      const { data, error: dbError } = await supabase
        .from('spfc_latest_videos')
        .select('*')
        .order('published_at', { ascending: false });

      if (dbError) throw dbError;

      if (!data || data.length === 0) {
        setError('No videos found. Videos are synced weekly - check back soon!');
        setVideos([]);
      } else {
        const formattedVideos: Video[] = (data as DatabaseVideo[]).map(video => ({
          title: video.title,
          url: video.youtube_url,
          thumbnail: video.thumbnail_url
        }));
        setVideos(formattedVideos);
      }
    } catch (err) {
      console.error('Failed to load YouTube videos:', err);
      setError('Failed to load videos. Please try again later.');
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading videos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-black px-4 sm:px-8 py-6 sm:py-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center text-red-400 py-12">
            <p className="text-lg">{error}</p>
            <p className="text-sm mt-2">Please check your YouTube API configuration.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-5xl mx-auto">
        {/* Video Grid - Stacked vertically, one per row */}
        <div className="space-y-6">
          {videos.length > 0 ? (
            videos.map((video, index) => (
              <div key={index} className="flex flex-col">
                {/* Thumbnail with rounded corners and thin red border */}
                <ExternalLinkDiv
                  url={video.url}
                  className="relative group w-full"
                >
                  <div className="relative rounded-lg overflow-hidden border border-red-600 shadow-lg hover:shadow-xl transition-shadow">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-auto aspect-video object-cover hover:opacity-90 transition-opacity"
                      loading="lazy"
                      onError={(e) => {
                        // Fallback thumbnail
                        (e.target as HTMLImageElement).src = 'https://img.youtube.com/vi/3KWW17dgzzY/maxresdefault.jpg';
                      }}
                    />
                    {/* Play button overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                      <Play className="h-16 w-16 text-white drop-shadow-lg fill-white" />
                    </div>
                  </div>
                </ExternalLinkDiv>

                {/* Video Title - One line header underneath */}
                <h3 className="text-white text-lg sm:text-xl font-bold mt-2 leading-tight line-clamp-2">
                  {video.title}
                </h3>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-400 py-12">
              <p className="text-lg">No videos available at the moment.</p>
              <p className="text-sm mt-2">Check back soon for latest match highlights and content!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
