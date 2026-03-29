import { isBunnyCdnUrl, isBunnyStreamId, getBunnyStreamEmbedUrl } from "@/lib/bunny";

interface BunnyMediaRendererProps {
  url: string;
  mediaType: string;
  className?: string;
  onMediaClick?: (media: { url: string; type: string }) => void;
}

const BunnyMediaRenderer = ({ url, mediaType, className = "", onMediaClick }: BunnyMediaRendererProps) => {
  // Bunny Stream video (UUID ID)
  if (isBunnyStreamId(url) || mediaType === "bunny_video") {
    const videoId = isBunnyStreamId(url) ? url : url;
    return (
      <div className={`relative w-full aspect-video rounded-xl overflow-hidden ${className}`}
           style={{ boxShadow: "0 0 30px 5px rgba(236,72,153,0.3), 0 0 60px 10px rgba(236,72,153,0.15)" }}>
        <iframe
          src={getBunnyStreamEmbedUrl(videoId)}
          loading="lazy"
          className="w-full h-full border-0"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  // Bunny CDN image
  if (isBunnyCdnUrl(url) || mediaType === "photo") {
    return (
      <img
        src={url}
        alt="Conteúdo"
        loading="lazy"
        className={`w-full rounded-xl object-cover max-h-[500px] ${className} ${onMediaClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''}`}
        onClick={() => onMediaClick?.({ url, type: "photo" })}
      />
    );
  }

  // Generic video URL
  if (mediaType === "video" || url.endsWith(".mp4") || url.endsWith(".webm")) {
    return (
      <div className={`relative w-full ${onMediaClick ? 'cursor-pointer' : ''}`} onClick={() => onMediaClick?.({ url, type: "video" })}>
        <video src={url} className={`w-full rounded-xl max-h-[500px] ${className}`} controls preload="metadata" />
      </div>
    );
  }

  // Fallback image
  return (
    <img
      src={url}
      alt="Conteúdo"
      loading="lazy"
      className={`w-full rounded-xl object-cover max-h-[500px] ${className} ${onMediaClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''}`}
      onClick={() => onMediaClick?.({ url, type: "photo" })}
    />
  );
};

export default BunnyMediaRenderer;
