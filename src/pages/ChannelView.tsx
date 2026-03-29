import { useState, useRef } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useChannelPosts, useCreatePost, useDeletePost, useChannels } from "@/hooks/useChannelPosts";
import BunnyMediaRenderer from "@/components/BunnyMediaRenderer";
import { isBunnyStreamId, BUNNY_LIBRARY_ID } from "@/lib/bunny";
import { ArrowLeft, Send, Camera, Film, ListVideo, UserCircle2, Trash2, X, BadgeCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface PendingMedia {
  url: string;
  media_type: string;
  label: string;
}

const ChannelView = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: channels = [] } = useChannels();
  const { data: posts = [], isLoading } = useChannelPosts(id);
  const createPost = useCreatePost();
  const deletePostMut = useDeletePost();

  const [text, setText] = useState("");
  const [pendingMedia, setPendingMedia] = useState<PendingMedia[]>([]);
  const [showPhotoInput, setShowPhotoInput] = useState(false);
  const [showVideoInput, setShowVideoInput] = useState(false);
  const [showCollectionInput, setShowCollectionInput] = useState(false);
  const [photoUrl, setPhotoUrl] = useState("");
  const [videoId, setVideoId] = useState("");
  const [collectionUrl, setCollectionUrl] = useState("");
  const [isLoadingCollection, setIsLoadingCollection] = useState(false);
  const [fullscreenMedia, setFullscreenMedia] = useState<{ url: string; type: string } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const channel = channels.find((c) => c.id === id);

  if (!user || (!user.isAdmin && !user.hasPaid)) {
    return <Navigate to="/" replace />;
  }

  if (!isLoading && channels.length > 0 && !channel) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleAddPhoto = () => {
    if (!photoUrl.trim()) return;
    setPendingMedia((prev) => [...prev, { url: photoUrl.trim(), media_type: "photo", label: "Foto" }]);
    setPhotoUrl("");
    setShowPhotoInput(false);
    toast.success("Foto adicionada ao post!");
  };

  const handleAddVideo = () => {
    if (!videoId.trim()) return;
    const isStream = isBunnyStreamId(videoId.trim());
    setPendingMedia((prev) => [
      ...prev,
      { url: videoId.trim(), media_type: isStream ? "bunny_video" : "video", label: isStream ? "Vídeo Bunny" : "Vídeo" },
    ]);
    setVideoId("");
    setShowVideoInput(false);
    toast.success("Vídeo adicionado ao post!");
  };

  const handleAddCollection = async () => {
    if (!collectionUrl.trim()) return;

    // Extrair UUID da URL ou texto iterado
    const uuidMatch = collectionUrl.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    const extractedId = uuidMatch ? uuidMatch[0] : null;

    if (!extractedId) {
      toast.error("ID da coleção não encontrado na URL ou texto inserido.");
      return;
    }

    setIsLoadingCollection(true);
    try {
      const apiKey = import.meta.env.VITE_BUNNY_STREAM_API_KEY;
      if (!apiKey) {
        toast.error("VITE_BUNNY_STREAM_API_KEY não configurada no .env");
        setIsLoadingCollection(false);
        return;
      }

      const res = await fetch(`https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos?collection=${extractedId}&itemsPerPage=100`, {
        headers: {
          "AccessKey": apiKey,
          "accept": "application/json"
        }
      });

      if (!res.ok) throw new Error("Erro da API do Bunny");
      const data = await res.json();
      
      if (!data.items || data.items.length === 0) {
        toast.warning("Nenhum vídeo encontrado nesta coleção.");
        setIsLoadingCollection(false);
        return;
      }

      const newMedia = data.items.map((video: any) => ({
        url: video.guid,
        media_type: "bunny_video",
        label: "Vídeo Coleção"
      }));

      setPendingMedia((prev) => [...prev, ...newMedia]);
      setCollectionUrl("");
      setShowCollectionInput(false);
      toast.success(`${data.items.length} vídeos da coleção adicionados!`);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao buscar vídeos da coleção.");
    } finally {
      setIsLoadingCollection(false);
    }
  };

  const removeMedia = (index: number) => {
    setPendingMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text && pendingMedia.length === 0) return;
    if (!channel) return;

    try {
      await createPost.mutateAsync({
        channelId: channel.id,
        text: text || undefined,
        media: pendingMedia.length > 0 ? pendingMedia.map((m) => ({ url: m.url, media_type: m.media_type })) : undefined,
      });
      setText("");
      setPendingMedia([]);
      toast.success("Post publicado!");
    } catch (err) {
      toast.error("Erro ao publicar o post.");
    }
  };

  const handleDelete = async (postId: string) => {
    if (!channel) return;
    try {
      await deletePostMut.mutateAsync({ postId, channelId: channel.id });
      toast.success("Post removido!");
    } catch {
      toast.error("Erro ao remover post.");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center gap-4 px-6 border-b border-border h-16 shrink-0 bg-card">
        <Link to={user.isAdmin ? "/admin" : "/dashboard"} className="p-2 hover:bg-muted rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </Link>
        <div>
          <h1 className="font-semibold text-lg text-foreground flex items-center gap-2">
            <span className="text-muted-foreground">#</span> {channel?.title || "..."}
            <BadgeCheck className="w-[1.2em] h-[1.2em] text-white fill-primary flex-shrink-0" />
          </h1>
          <p className="text-xs text-muted-foreground line-clamp-1">{channel?.description}</p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6" ref={scrollRef}>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center py-8">
            <h2 className="text-2xl font-bold font-display text-primary mb-2 flex items-center justify-center gap-2">
              Bem-vindo a #{channel?.title}!
              <BadgeCheck className="w-6 h-6 text-background fill-primary" />
            </h2>
            <p className="text-muted-foreground">{channel?.description}</p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {posts.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Ainda não há nenhuma postagem por aqui.</p>
              ) : (
                posts.map((post) => (
                  <div key={post.id} className="group flex gap-4">
                    <UserCircle2 className="w-10 h-10 text-primary shrink-0 opacity-80" />
                    <div className="flex-1 bg-card border border-border/50 rounded-2xl p-4 relative">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-primary">Admin (Conteúdo Vip)</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(post.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      {post.text && <p className="text-foreground/90 whitespace-pre-wrap mb-3 text-sm md:text-base">{post.text}</p>}

                      {post.post_media && post.post_media.length > 0 && (
                        <div className="space-y-3 mt-3">
                          {post.post_media
                            .sort((a, b) => a.sort_order - b.sort_order)
                            .map((m) => (
                              <BunnyMediaRenderer
                                key={m.id}
                                url={m.url}
                                mediaType={m.media_type}
                                className="w-full"
                                onMediaClick={(media) => setFullscreenMedia(media)}
                              />
                            ))}
                        </div>
                      )}

                      {user.isAdmin && (
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="absolute top-4 right-4 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>

      {/* Admin Composer */}
      {user.isAdmin && (
        <div className="shrink-0 p-4 md:p-6 border-t border-border bg-card">
          <div className="max-w-4xl mx-auto flex flex-col gap-2">
            {/* Pending Media Tray */}
            {pendingMedia.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2 p-3 bg-muted/50 rounded-xl border border-border">
                {pendingMedia.map((m, idx) => (
                  <div key={idx} className="relative group flex items-center gap-2 bg-background border border-border rounded-lg px-3 py-2 text-sm">
                    <span className={`text-xs font-bold uppercase tracking-wider ${m.media_type === "bunny_video" ? "text-pink-400" : "text-primary"}`}>
                      {m.label}
                    </span>
                    <span className="text-muted-foreground text-xs max-w-[120px] truncate">{m.url}</span>
                    <button onClick={() => removeMedia(idx)} className="text-muted-foreground hover:text-destructive ml-1">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* URL Input Popups */}
            {showPhotoInput && (
              <div className="flex items-center gap-2 p-3 bg-muted/60 rounded-xl border border-primary/30 animate-in slide-in-from-bottom-2">
                <Camera className="w-5 h-5 text-primary shrink-0" />
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddPhoto())}
                  placeholder="Cole a URL da foto (Bunny CDN ou qualquer link)..."
                  className="flex-1 bg-transparent border-none focus:outline-none text-sm text-foreground placeholder:text-muted-foreground"
                  autoFocus
                />
                <button onClick={handleAddPhoto} className="px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-bold hover:opacity-90">
                  Adicionar
                </button>
                <button onClick={() => { setShowPhotoInput(false); setPhotoUrl(""); }} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {showVideoInput && (
              <div className="flex items-center gap-2 p-3 bg-muted/60 rounded-xl border border-pink-500/30 animate-in slide-in-from-bottom-2">
                <Film className="w-5 h-5 text-pink-400 shrink-0" />
                <input
                  type="text"
                  value={videoId}
                  onChange={(e) => setVideoId(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddVideo())}
                  placeholder="Cole o ID do vídeo Bunny Stream (UUID) ou URL..."
                  className="flex-1 bg-transparent border-none focus:outline-none text-sm text-foreground placeholder:text-muted-foreground"
                  autoFocus
                />
                <button onClick={handleAddVideo} className="px-3 py-1.5 bg-pink-500 text-white rounded-lg text-xs font-bold hover:opacity-90">
                  Adicionar
                </button>
                <button onClick={() => { setShowVideoInput(false); setVideoId(""); }} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {showCollectionInput && (
              <div className="flex items-center gap-2 p-3 bg-muted/60 rounded-xl border border-purple-500/30 animate-in slide-in-from-bottom-2">
                <ListVideo className="w-5 h-5 text-purple-400 shrink-0" />
                <input
                  type="text"
                  value={collectionUrl}
                  onChange={(e) => setCollectionUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCollection())}
                  placeholder="Cole o ID ou URL da Coleção do Bunny Stream..."
                  className="flex-1 bg-transparent border-none focus:outline-none text-sm text-foreground placeholder:text-muted-foreground"
                  autoFocus
                  disabled={isLoadingCollection}
                />
                <button onClick={handleAddCollection} disabled={isLoadingCollection} className="px-3 py-1.5 bg-purple-500 text-white rounded-lg text-xs font-bold hover:opacity-90 disabled:opacity-50 flex items-center gap-2">
                  {isLoadingCollection ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                  Adicionar Coleção
                </button>
                <button onClick={() => { setShowCollectionInput(false); setCollectionUrl(""); }} disabled={isLoadingCollection} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <form onSubmit={handleSend} className="bg-background border border-border rounded-xl flex items-center p-2 focus-within:ring-2 focus-within:ring-primary/50 transition-shadow gap-1">
              {/* Media Buttons */}
              <div className="flex items-center gap-0.5 px-1 border-r border-border shrink-0">
                <button
                  type="button"
                  onClick={() => { setShowPhotoInput(!showPhotoInput); setShowVideoInput(false); setShowCollectionInput(false); }}
                  className={`p-2.5 rounded-lg transition-colors ${showPhotoInput ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  title="Adicionar Foto (Bunny CDN)"
                >
                  <Camera className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => { setShowVideoInput(!showVideoInput); setShowPhotoInput(false); setShowCollectionInput(false); }}
                  className={`p-2.5 rounded-lg transition-colors ${showVideoInput ? "bg-pink-500/20 text-pink-400" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  title="Adicionar Vídeo (Bunny Stream)"
                >
                  <Film className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => { setShowCollectionInput(!showCollectionInput); setShowPhotoInput(false); setShowVideoInput(false); }}
                  className={`p-2.5 rounded-lg transition-colors ${showCollectionInput ? "bg-purple-500/20 text-purple-400" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  title="Adicionar Coleção de Vídeos (Bunny Stream)"
                >
                  <ListVideo className="w-5 h-5" />
                </button>
              </div>

              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Mensagem para #${channel?.title || ""}...`}
                className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 px-4 py-2 text-sm text-foreground"
              />

              <button
                type="submit"
                disabled={(!text && pendingMedia.length === 0) || createPost.isPending}
                className="p-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {createPost.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {fullscreenMedia && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm cursor-zoom-out" onClick={() => setFullscreenMedia(null)}>
          <button className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors bg-white/10 p-2 rounded-full z-50" onClick={() => setFullscreenMedia(null)}>
            <X className="w-6 h-6" />
          </button>
          {fullscreenMedia.type === "video" ? (
            <video src={fullscreenMedia.url} controls autoPlay className="max-w-full max-h-full object-contain cursor-default relative z-10" onClick={(e) => e.stopPropagation()} />
          ) : (
            <img src={fullscreenMedia.url} className="max-w-full max-h-full object-contain cursor-default relative z-10" onClick={(e) => e.stopPropagation()} />
          )}
        </div>
      )}
    </div>
  );
};

export default ChannelView;
