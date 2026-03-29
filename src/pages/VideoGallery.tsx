import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft, Play, Loader2, Video as VideoIcon, Image as ImageIcon, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

import { BUNNY_LIBRARY_ID } from "@/lib/bunny";

const BUNNY_COLLECTION_ID = "76e4fa7d-bc06-48f7-b804-d584cfc0ea69";

interface BunnyVideo {
  guid: string;
  title: string;
  thumbnailFileName: string;
}

interface BunnyPhoto {
  ObjectName: string;
  Path: string;
  IsDirectory: boolean;
}

export default function VideoGallery() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [fullscreenMedia, setFullscreenMedia] = useState<{ url: string; type: "video" | "photo", guid?: string } | null>(null);

  // Fetch Videos automaticamente da Collection via Bunny API
  const { data: videos, isLoading: isLoadingVideos } = useQuery({
    queryKey: ["bunny_videos"],
    queryFn: async () => {
      const apiKey = import.meta.env.VITE_BUNNY_STREAM_API_KEY;
      if (!apiKey) {
        console.warn("VITE_BUNNY_STREAM_API_KEY não configurada no .env. Configure para listar os vídeos da coleção.");
        return [];
      }

      const res = await fetch(`https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos?collection=${BUNNY_COLLECTION_ID}&itemsPerPage=100`, {
        headers: {
          "AccessKey": apiKey,
          "accept": "application/json"
        }
      });
      if (!res.ok) throw new Error("Erro ao buscar vídeos do Bunny");
      const data = await res.json();
      return data.items as BunnyVideo[];
    },
  });

  // Usa parametro opcional da url ou o do .env caso nao tenha
  const modeloNome = new URLSearchParams(window.location.search).get("modelo") || import.meta.env.VITE_BUNNY_PHOTOS_FOLDER || "nakary-sp";

  // Mapeamento: URL da CDN dinâmica
  const photoBaseUrl = `https://princesas-fotos.b-cdn.net/modelos/${modeloNome}`;

  // Fetch Fotos dinâmico da Storage
  const { data: photos, isLoading: isLoadingPhotos } = useQuery({
    queryKey: ["bunny_photos", modeloNome],
    queryFn: async () => {
      const apiKey = import.meta.env.VITE_BUNNY_STORAGE_API_KEY;
      if (!apiKey) {
        console.warn("VITE_BUNNY_STORAGE_API_KEY não configurada no arquivo .env. Configure para listar as fotos da Storage.");
        return [];
      }

      // API Fetch para a pasta específica do modelo
      const res = await fetch(`https://storage.bunnycdn.com/princesas-fotos/modelos/${modeloNome}/`, {
        headers: {
          "AccessKey": apiKey,
          "accept": "application/json"
        }
      });
      if (!res.ok) throw new Error("Erro ao buscar fotos da Bunny Storage");
      const data = await res.json();

      // Filtro: Garante que ignora diretórios e busca apenas arquivos formato imagem
      return (data as BunnyPhoto[]).filter(p => !p.IsDirectory && p.ObjectName.match(/\.(jpg|jpeg|png|gif|webp)$/i));
    },
  });

  // Geração do caminho base da Thumbnail (a Stream URL PULL ZONE deve ser extraída, ou podemos usar a genérica .b-cdn.net)
  const getThumbnailUrl = (guid: string, thumbnailFileName: string) => {
    // Essa URL é gerada pelo Bunny Stream para todas as livrarias, podemos usar a vz atual 
    // ou importar a URL da Stream do .env caso haja uma pull zone customizada.
    const streamDomain = import.meta.env.VITE_BUNNY_STREAM_DOMAIN || "vz-b0344045-658.b-cdn.net";
    return `https://${streamDomain}/${guid}/${thumbnailFileName}`;
  };

  // (Removido o photoBaseUrl antigo, pois definimos a constante dinâmica modeloNome e as urls dinâmicas acima)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-12 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6 text-muted-foreground hover:text-primary gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Início
        </Button>

        <div className="mb-8 flex flex-col items-center text-center space-y-3">
          <div className="p-3 bg-primary/10 rounded-full shadow-lg shadow-primary/20">
            <VideoIcon className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-black text-foreground uppercase tracking-tight">
            Galeria <span className="text-gradient-primary">VIP</span>
          </h1>
          <p className="text-muted-foreground">Conteúdos exclusivos da Coleção, sincronizados automaticamente.</p>
        </div>

        {/* --- SEÇÃO VÍDEOS --- */}
        <div className="space-y-8 animate-in fade-in duration-500 w-full mb-16">
          <div className="flex items-center gap-2 mb-6 border-b border-border/50 pb-2">
            <VideoIcon className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold font-display text-foreground">Vídeos Exclusivos</h2>
          </div>
          {isLoadingVideos ? (
            <div className="flex justify-center flex-col items-center gap-4 py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-medium">Sincronizando vídeos da coleção...</p>
            </div>
          ) : videos?.length === 0 ? (
            <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border flex flex-col items-center">
              <VideoIcon className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-bold text-foreground">Nenhum vídeo disponível</h3>
              <p className="text-muted-foreground max-w-md mt-2">Nenhum vídeo retornado ou as chaves VITE_BUNNY_STREAM_API_KEY não foram preenchidas no arquivo .env.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {videos?.map(video => (
                <div
                  key={video.guid}
                  className="group relative cursor-pointer rounded-2xl overflow-hidden border border-border/60 hover:border-primary/60 transition-all duration-300 hover:shadow-[0_0_30px_hsla(330,90%,56%,0.2)] bg-card"
                  onClick={() => setFullscreenMedia({ url: "", type: "video", guid: video.guid })}
                >
                  <div className="aspect-video relative overflow-hidden bg-muted">
                    <img
                      src={getThumbnailUrl(video.guid, video.thumbnailFileName)}
                      alt={video.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-primary/50 text-white group-hover:scale-110 group-hover:bg-primary transition-all duration-300 shadow-[0_0_15px_hsla(330,90%,56%,0.5)]">
                        <Play className="w-6 h-6 ml-1 text-white fill-white" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4 relative bg-card">
                    <h3 className="font-bold text-foreground line-clamp-2 pr-4 text-sm md:text-base">{video.title || "Conteúdo Exclusivo"}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* --- SEÇÃO FOTOS --- */}
        <div className="space-y-8 animate-in fade-in duration-700 w-full pt-10 border-t border-border/50">
          <div className="flex items-center gap-2 mb-6">
            <ImageIcon className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold font-display text-foreground">Fotos</h2>
          </div>
          {isLoadingPhotos ? (
            <div className="flex justify-center flex-col items-center gap-4 py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-medium">Buscando fotos da Storage...</p>
            </div>
          ) : photos?.length === 0 ? (
            <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border flex flex-col items-center">
              <ImageIcon className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-bold text-foreground">Nenhuma foto disponível</h3>
              <p className="text-muted-foreground max-w-md mt-2">Configure VITE_BUNNY_STORAGE_API_KEY, VITE_BUNNY_STORAGE_ZONE e VITE_BUNNY_CDN_URL no arquivo .env.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos?.map((photo, i) => (
                <div
                  key={i}
                  onClick={() => setFullscreenMedia({ url: `${photoBaseUrl}/${photo.ObjectName}`, type: "photo" })}
                  className="group relative cursor-pointer rounded-2xl overflow-hidden border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_20px_hsla(330,90%,56%,0.2)] aspect-square bg-muted"
                >
                  <img
                    src={`${photoBaseUrl}/${photo.ObjectName}`}
                    alt={photo.ObjectName}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 pointer-events-none" />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Lightbox Modal Dark/Pink */}
      {fullscreenMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-12">
          {/* Overlay fundo Dark escuro com leve blur */}
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md animate-in fade-in" onClick={() => setFullscreenMedia(null)} />

          {/* Close Button X */}
          <button
            className="absolute top-4 right-4 md:top-6 md:right-6 text-white/50 hover:text-white transition-colors bg-white/10 hover:bg-white/20 p-2.5 rounded-full z-[60]"
            onClick={() => setFullscreenMedia(null)}
          >
            <X className="w-6 h-6" />
          </button>

          {/* Modal Container */}
          <div className="relative w-full max-w-6xl z-10 animate-in zoom-in-95 duration-300">
            {/* Dark/Pink Glowing Border - Efeito exclusivo Dark/Pink */}
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-pink-600/30 via-primary/50 to-pink-500/30 blur-2xl opacity-70 pointer-events-none" />
            <div className="absolute -inset-[2px] rounded-2xl bg-gradient-to-b from-primary/50 to-pink-600/50 pointer-events-none opacity-50" />

            {/* Player / Imagem Wrapper */}
            <div className="relative bg-[#09090b] rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-[0_0_50px_rgba(236,72,153,0.15)] flex items-center justify-center aspect-auto min-h-[50vh] max-h-[85vh]">
              {fullscreenMedia.type === "video" ? (
                <iframe
                  src={`https://iframe.mediadelivery.net/embed/${BUNNY_LIBRARY_ID}/${fullscreenMedia.guid}?autoplay=true&loop=false&muted=false&preload=true`}
                  loading="lazy"
                  className="w-full aspect-video md:aspect-auto md:h-[80vh] border-0 outline-none"
                  allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;"
                  allowFullScreen
                />
              ) : (
                <img
                  src={fullscreenMedia.url}
                  className="max-w-full max-h-[85vh] object-contain relative z-10"
                  alt="Fullscreen view"
                  onClick={(e) => e.stopPropagation()}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
