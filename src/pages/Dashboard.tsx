import { useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useChannels, useChannelPosts } from "@/hooks/useChannelPosts";
import { Lock, Folder, Search, BadgeCheck, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Dashboard = () => {
  const { user } = useAuth();
  const { data: channels = [], isLoading } = useChannels();
  const [searchTerm, setSearchTerm] = useState("");

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-12">
        <div className="container px-4 md:px-8 max-w-5xl mx-auto">
          <div className="mb-8 border-b border-border pb-6">
            <h1 className="text-3xl font-bold font-display text-foreground">
              Bem-vindo, {user.name}!
            </h1>
            <p className="text-muted-foreground mt-2">
              Esta é sua área exclusiva. Acesse as categorias abaixo para ver os conteúdos.
            </p>
          </div>

          {!user.hasPaid && (
            <div className="mb-8 p-6 bg-muted/50 rounded-xl border border-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-foreground">Sua conta é gratuita</h2>
                <p className="text-muted-foreground mt-1 text-sm">Assine agora para ganhar acesso VIP e desbloquear todas as categorias.</p>
              </div>
              <a href="/#planos" className="bg-gradient-primary text-primary-foreground font-semibold px-6 py-2.5 rounded-full hover:opacity-90 transition-opacity whitespace-nowrap">
                Assinar Agora
              </a>
            </div>
          )}

          <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <h2 className="text-xl font-bold font-display text-foreground">Modelos</h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Pesquisar pelo nome..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-card border border-border rounded-full pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {channels.length === 0 ? (
                <p className="col-span-full text-center text-muted-foreground py-12">Nenhum conteúdo disponível no momento.</p>
              ) : (
                channels
                  .filter(c => c.title.toLowerCase().includes(searchTerm.toLowerCase()))
                  .sort((a, b) => a.title.localeCompare(b.title))
                  .map((channel) => {
                    const isLocked = !user.hasPaid;

                    const cardContent = (
                      <div className={`bg-card border border-border rounded-xl overflow-hidden transition-colors ${!isLocked ? 'hover:border-primary/50' : ''}`}>
                        <div className="h-48 flex flex-col items-center justify-center relative group overflow-hidden">
                          <div className="absolute inset-0 bg-muted/40 z-0" />
                          {channel.cover_url && (
                             <img src={channel.cover_url} alt={channel.title} className="absolute inset-0 w-full h-full object-cover z-10 opacity-50 group-hover:opacity-70 transition-opacity" loading="lazy" />
                          )}
                          <div className="z-20 flex flex-col items-center justify-center transition-transform group-hover:scale-105">
                            {isLocked ? (
                              <>
                                <Lock className="w-10 h-10 mb-2 text-foreground/90 drop-shadow-md" />
                                <span className="text-lg font-bold text-foreground drop-shadow-md">Conteúdo Bloqueado</span>
                              </>
                            ) : (
                              <>
                                <Folder className="w-10 h-10 mb-2 text-foreground/90 drop-shadow-md" />
                                <span className="text-lg font-bold text-foreground drop-shadow-md">Acessar Conteúdo</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-lg mb-1 flex items-center gap-1">
                            {channel.title}
                            <BadgeCheck className="w-5 h-5 text-background fill-primary flex-shrink-0" />
                          </h3>
                          <p className="text-sm mt-1 mb-2 text-muted-foreground line-clamp-2">{channel.description}</p>
                          <p className="text-xs text-muted-foreground">Criado em: {new Date(channel.created_at).toLocaleDateString("pt-BR")}</p>
                        </div>
                      </div>
                    );

                    if (isLocked) {
                      return <div key={channel.id}>{cardContent}</div>;
                    }

                    return (
                      <Link to={`/channel/${channel.id}`} key={channel.id} className="block">
                        {cardContent}
                      </Link>
                    );
                  })
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
