import React, { useRef, useEffect } from 'react';

interface VideoPlayerProps {
  src?: string | null;
  youtubeId?: string;
  videoSource?: 'veo' | 'youtube';
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  className?: string;
  startTime?: number;
  endTime?: number;
  onEnded?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  src, 
  youtubeId,
  videoSource = 'veo',
  autoPlay = true, 
  loop = true, 
  muted = true,
  className,
  startTime = 0,
  endTime,
  onEnded
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoSource === 'veo' && videoRef.current) {
      if (autoPlay) {
        videoRef.current.play().catch(e => console.log("Autoplay prevented:", e));
      }
    }
  }, [src, autoPlay, videoSource]);

  if (videoSource === 'youtube' && youtubeId) {
    // Sanitize times
    const start = !isNaN(startTime) ? Math.floor(startTime) : 0;
    // Ensure end time is strictly greater than start time if provided
    const end = (endTime && !isNaN(endTime) && endTime > start) ? Math.floor(endTime) : undefined;
    
    // Construct YouTube Embed URL
    // REMOVED 'origin' parameter which often causes Error 153 in sandboxed/preview environments
    // Added 'iv_load_policy=3' to hide annotations
    let url = `https://www.youtube.com/embed/${youtubeId}?autoplay=${autoPlay ? 1 : 0}&mute=${muted ? 1 : 0}&controls=0&playsinline=1&rel=0&iv_load_policy=3&start=${start}`;
    
    if (end) {
      url += `&end=${end}`;
    }
    
    // Loop logic for segments
    // Note: Standard YouTube Iframe embed 'loop' parameter only works with playlist. 
    if (loop && !end) {
       url += `&loop=1&playlist=${youtubeId}`;
    }

    return (
       <div className={`relative overflow-hidden rounded-2xl bg-black ${className}`}>
        <iframe
          src={url}
          className="w-full h-full object-cover pointer-events-none scale-[1.35]" // scale to remove black bars/controls roughly
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          // Changed to no-referrer to prevent origin mismatch blocking
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-presentation"
        />
        <div className="absolute inset-0 bg-transparent pointer-events-auto" /> {/* block interaction */}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-black ${className}`}>
      <video
        ref={videoRef}
        src={src || ''}
        className="w-full h-full object-cover"
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline
        onEnded={onEnded}
        controls={false}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none" />
    </div>
  );
};