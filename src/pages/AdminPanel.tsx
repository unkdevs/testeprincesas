import { useState, useEffect } from "react";
import { Navigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useChannels, useCreateChannel, useDeleteChannel, useUpdateChannel, DbChannel } from "@/hooks/useChannelPosts";
import { useStarModels, useCreateStarModel, useUpdateStarModel, useDeleteStarModel, DbStarModel } from "@/hooks/useStarModels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Trash2, MessageSquare, Folder, Edit, Image as ImageIcon, Video, X, Users, ShieldCheck, Download } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Local fallback images for initial models
import esterMuniz from "@/assets/ester-muniz.jpg";
import mariAvila from "@/assets/mari-avila.jpg";
import mcMirella from "@/assets/mc-mirella.png";
import kerolayChaves from "@/assets/kerolay-chaves.webp";
import amiichan from "@/assets/amiichan.png";
import kinechan from "@/assets/kinechan.jpg";

const LOCAL_FALLBACK_MODELS = [
  { name: "Ester Muniz", image_url: esterMuniz, sort_order: 1 },
  { name: "Mari Ávila", image_url: mariAvila, sort_order: 2 },
  { name: "Mc Mirella", image_url: mcMirella, sort_order: 3 },
  { name: "Kerolay Chaves", image_url: kerolayChaves, sort_order: 4 },
  { name: "Amiichan", image_url: amiichan, sort_order: 5 },
  { name: "Kinechan", image_url: kinechan, sort_order: 6 },
];

const AdminPanel = () => {
  const { user, upgradeUser } = useAuth();
  
  // Supabase data
  const { data: channels = [] } = useChannels();
  const createChannel = useCreateChannel();
  const deleteChannelMut = useDeleteChannel();
  const updateChannelMut = useUpdateChannel();
  
  const { data: starModels = [] } = useStarModels();
  const createModelMut = useCreateStarModel();
  const updateModelMut = useUpdateStarModel();
  const deleteModelMut = useDeleteStarModel();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Edit State
  const [editingChannel, setEditingChannel] = useState<DbChannel | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCoverUrl, setEditCoverUrl] = useState("");

  // Users State
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [upgradingUser, setUpgradingUser] = useState<any | null>(null);

  // Models State
  const [modelName, setModelName] = useState("");
  const [modelImage, setModelImage] = useState("");
  const [editingModel, setEditingModel] = useState<DbStarModel | null>(null);
  const [editModelName, setEditModelName] = useState("");
  const [editModelImage, setEditModelImage] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (data) setAllUsers(data);
    };
    fetchUsers();
  }, []);

  const handleToggleAdmin = async (email: string, makeAdmin: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_admin: makeAdmin }).eq('email', email);
    if (!error) {
      setAllUsers(prev => prev.map(u => u.email === email ? { ...u, is_admin: makeAdmin } : u));
      toast.success(makeAdmin ? "Privilégios de Administrador concedidos!" : "Privilégios de Administrador removidos!");
    } else {
      toast.error("Erro ao alterar privilégios: " + error.message);
    }
  };

  const handleAssignPlan = async (email: string, planName: string) => {
    if (upgradeUser) {
      await upgradeUser(email, planName);
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (data) setAllUsers(data);
      setUpgradingUser(null);
    }
  };

  // Protect route
  if (!user || (!user.isAdmin && user.email !== "muriloporte@icloud.com")) {
    return <Navigate to="/" replace />;
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, isEditing: boolean) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingCover(true);
      setUploadProgress(10);
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      setUploadProgress(40);
      const { error: uploadError } = await supabase.storage
        .from('fotos-modelos')
        .upload(filePath, file);

      if (uploadError) {
        throw new Error("O bucket 'fotos-modelos' não existe ou não tem permissão pública.");
      }

      setUploadProgress(70);
      const { data: publicUrlData } = supabase.storage
        .from('fotos-modelos')
        .getPublicUrl(filePath);

      const publicUrl = publicUrlData.publicUrl;
      setUploadProgress(100);
      
      if (isEditing) {
        setEditCoverUrl(publicUrl);
        // Salvar automaticamente conforme requisitado
        if (editingChannel) {
          await updateChannelMut.mutateAsync({ 
            id: editingChannel.id, 
            title: editTitle, 
            description: editDescription, 
            cover_url: publicUrl 
          });
          toast.success("Foto enviada e salva automaticamente!");
        }
      } else {
        setCoverUrl(publicUrl);
        toast.success("Foto pronta para criação!");
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Erro ao fazer upload da imagem.");
    } finally {
      setTimeout(() => {
        setUploadingCover(false);
        setUploadProgress(0);
      }, 1000);
    }
  };

  const handleModelFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, isEditing: boolean) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingCover(true);
      setUploadProgress(10);
      
      const fileExt = file.name.split('.').pop();
      const fileName = `model_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      setUploadProgress(40);
      const { error: uploadError } = await supabase.storage
        .from('fotos-modelos')
        .upload(filePath, file);

      if (uploadError) {
        throw new Error("O bucket 'fotos-modelos' não existe ou não tem permissão pública.");
      }

      setUploadProgress(70);
      const { data: publicUrlData } = supabase.storage
        .from('fotos-modelos')
        .getPublicUrl(filePath);

      const publicUrl = publicUrlData.publicUrl;
      setUploadProgress(100);
      
      if (isEditing) {
        setEditModelImage(publicUrl);
        if (editingModel) {
          await updateModelMut.mutateAsync({ 
            id: editingModel.id, 
            name: editModelName, 
            image_url: publicUrl 
          });
          toast.success("Foto da modelo enviada e salva automaticamente!");
        }
      } else {
        setModelImage(publicUrl);
        toast.success("Foto pronta para criação!");
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Erro ao fazer upload da imagem.");
    } finally {
      setTimeout(() => {
        setUploadingCover(false);
        setUploadProgress(0);
      }, 1000);
    }
  };

  const handleAddChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;
    try {
      await createChannel.mutateAsync({ title, description, cover_url: coverUrl });
      setTitle("");
      setDescription("");
      setCoverUrl("");
      toast.success("Categoria criada com sucesso!");
    } catch {
      toast.error("Erro ao criar categoria.");
    }
  };

  const openEdit = (channel: DbChannel) => {
    setEditingChannel(channel);
    setEditTitle(channel.title);
    setEditDescription(channel.description);
    setEditCoverUrl(channel.cover_url || "");
  };

  const handleSaveEdit = async () => {
    if (!editingChannel || !editTitle || !editDescription) return;
    try {
      await updateChannelMut.mutateAsync({ id: editingChannel.id, title: editTitle, description: editDescription, cover_url: editCoverUrl });
      setEditingChannel(null);
      toast.success("Categoria atualizada!");
    } catch {
      toast.error("Erro ao atualizar.");
    }
  };

  const handleDeleteChannel = async (id: string) => {
    try {
      await deleteChannelMut.mutateAsync(id);
      toast.success("Categoria removida!");
    } catch {
      toast.error("Erro ao remover.");
    }
  };

  const handleAddStarModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelName || !modelImage) return;
    try {
      await createModelMut.mutateAsync({ name: modelName, image_url: modelImage });
      setModelName("");
      setModelImage("");
      toast.success("Modelo adicionada!");
    } catch {
      toast.error("Erro ao adicionar modelo.");
    }
  };

  const openEditModel = (model: DbStarModel) => {
    setEditingModel(model);
    setEditModelName(model.name);
    setEditModelImage(model.image_url);
  };

  const handleSaveModelEdit = async () => {
    if (!editingModel || !editModelName || !editModelImage) return;
    try {
      await updateModelMut.mutateAsync({ id: editingModel.id, name: editModelName, image_url: editModelImage });
      setEditingModel(null);
      toast.success("Modelo atualizada!");
    } catch {
      toast.error("Erro ao atualizar modelo.");
    }
  };

  const handleDeleteModel = async (id: string) => {
    try {
      await deleteModelMut.mutateAsync(id);
      toast.success("Modelo removida!");
    } catch {
      toast.error("Erro ao remover modelo.");
    }
  };

  const handleImportDefaults = async () => {
    try {
      toast.info("Importando modelos iniciais...");
      const { error } = await supabase.from('star_models').insert(LOCAL_FALLBACK_MODELS);
      if (error) throw error;
      toast.success("Modelos iniciais importadas com sucesso! Atualize a página e altere as fotos delas agora.");
      setTimeout(() => window.location.reload(), 2000);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Erro importando as modelos");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-12">
        <div className="container px-4 md:px-8 max-w-4xl mx-auto">
          <div className="mb-8 border-b border-border pb-6">
            <h1 className="text-3xl font-bold font-display text-foreground">
              Painel do Administrador
            </h1>
            <p className="text-muted-foreground mt-2">
              Gerencie suas categorias (abas), membros e modelos. Tudo salvo no banco de dados e visível para todos.
            </p>
          </div>

          <Tabs defaultValue="channels" className="w-full">
            <TabsList className="mb-8 p-1.5 bg-muted/40 rounded-2xl w-full sm:w-auto inline-flex flex-wrap gap-1 h-auto">
              <TabsTrigger value="channels" className="rounded-xl flex-1 sm:px-8 py-3 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Conteúdos</TabsTrigger>
              <TabsTrigger value="users" className="rounded-xl flex-1 sm:px-8 py-3 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Membros & Admins</TabsTrigger>
              <TabsTrigger value="models" className="rounded-xl flex-1 sm:px-8 py-3 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Estrelas em Destaque</TabsTrigger>
            </TabsList>

            {/* CHANNELS TAB */}
            <TabsContent value="channels">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 border border-border bg-card p-6 rounded-xl h-fit">
                  <h2 className="text-xl font-semibold mb-4">Nova Categoria</h2>
                  <form onSubmit={handleAddChannel} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Nome da Categoria</Label>
                      <Input id="title" placeholder="Ex: Ensaios VIP" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Descrição</Label>
                      <Input id="description" placeholder="O que tem aqui?" value={description} onChange={(e) => setDescription(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="coverFile">Upload Foto de Apresentação (Opcional)</Label>
                      <Input id="coverFile" type="file" accept="image/*" onChange={(e) => handleFileUpload(e, false)} disabled={uploadingCover} />
                      {uploadingCover && (
                        <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                          <div className="bg-primary h-2.5 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                        </div>
                      )}
                      {coverUrl && !uploadingCover && (
                        <div className="mt-2 w-full h-32 bg-muted rounded-xl overflow-hidden border border-border">
                          <img src={coverUrl} className="w-full h-full object-cover" alt="Preview da Categoria" />
                        </div>
                      )}
                    </div>
                    <Button type="submit" className="w-full mt-4" disabled={createChannel.isPending}>
                      {createChannel.isPending ? "Criando..." : "Criar Categoria"}
                    </Button>
                  </form>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  <h2 className="text-xl font-semibold mb-4">Categorias Publicadas ({channels.length})</h2>
                  {channels.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8 bg-muted/30 rounded-xl border border-dashed border-border">Nenhuma categoria criada.</p>
                  ) : (
                    channels.map((channel) => (
                      <div key={channel.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-border bg-card rounded-xl hover:border-primary/50 transition-colors">
                        <Link to={`/channel/${channel.id}`} className="flex items-start gap-4 flex-1 group">
                          <div className="bg-muted p-2 rounded-lg text-primary shrink-0 h-14 w-14 flex items-center justify-center">
                            <Folder className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">{channel.title}</h3>
                            <p className="text-sm text-muted-foreground">{channel.description}</p>
                            <p className="text-xs text-muted-foreground mt-1 cursor-pointer hover:underline flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" /> Acessar Conteúdos
                            </p>
                          </div>
                        </Link>
                        <div className="flex items-center space-x-2 shrink-0">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(channel)} className="text-muted-foreground hover:text-primary hover:bg-primary/10">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteChannel(channel.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </TabsContent>

            {/* USERS TAB */}
            <TabsContent value="users" className="mt-0">
              <div className="bg-card border border-border rounded-3xl overflow-hidden p-6 sm:p-8 shadow-sm">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-3 font-display">
                  <div className="p-2 bg-primary/10 rounded-lg"><Users className="w-6 h-6 text-primary" /></div>
                  Membros Cadastrados ({allUsers.length})
                </h2>
                {allUsers.length === 0 ? (
                  <p className="text-muted-foreground text-center py-12 bg-muted/30 rounded-2xl border border-dashed border-border/50">Nenhum usuário encontado no banco de dados.</p>
                ) : (
                  <div className="space-y-4">
                    {allUsers.map((u, i) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border border-border bg-background rounded-2xl hover:border-primary/30 transition-colors">
                        <div>
                          <h3 className="font-bold text-foreground flex items-center gap-2 text-lg">
                            {u.name || "Usuário"}
                            {u.is_admin && <ShieldCheck className="w-5 h-5 text-emerald-500" />}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">{u.email}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <p className="text-xs text-muted-foreground"><span className="font-semibold text-foreground/70">Cadastro:</span> {new Date(u.created_at).toLocaleDateString("pt-BR")}</p>
                            <p className="text-xs text-muted-foreground"><span className="font-semibold text-foreground/70">Total Gasto:</span> R$ {u.total_spent?.toFixed(2) || "0.00"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col gap-1 items-end">
                            <span className={`text-[11px] px-3 py-1.5 rounded-full font-bold uppercase tracking-widest ${u.is_vip ? 'bg-primary/20 text-primary' : 'bg-muted border border-border text-muted-foreground'}`}>
                              {u.is_vip ? (u.plan_name ? `VIP: ${u.plan_name}` : 'Membro VIP') : 'Conta Grátis'}
                            </span>
                            {u.is_vip && u.plan_name !== "Vitalício" && u.plan_expires_at && (
                              <span className="text-[10px] text-muted-foreground font-medium">Expira em: {new Date(u.plan_expires_at).toLocaleDateString("pt-BR")}</span>
                            )}
                            {u.is_vip && u.plan_name === "Vitalício" && (
                              <span className="text-[10px] text-muted-foreground font-medium">Acesso Para Sempre</span>
                            )}
                          </div>
                          {u.email !== user?.email && (
                            <div className="flex flex-col sm:flex-row gap-2">
                              <Button variant="outline" size="sm" className="font-bold whitespace-nowrap rounded-lg" onClick={() => setUpgradingUser(u)}>Dar VIP</Button>
                              <Button variant={u.is_admin ? 'destructive' : 'secondary'} size="sm" className="font-bold whitespace-nowrap rounded-lg" onClick={() => handleToggleAdmin(u.email, !u.is_admin)}>
                                {u.is_admin ? 'Remover Admin' : 'Dar Admin'}
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* MODELS TAB */}
            <TabsContent value="models" className="mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 border border-border bg-card p-6 rounded-xl h-fit">
                  <h2 className="text-xl font-semibold mb-4">Adicionar Modelo</h2>
                  <form onSubmit={handleAddStarModel} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="model-name">Nome da Modelo</Label>
                      <Input id="model-name" placeholder="Ex: Mari Ávila" value={modelName} onChange={(e) => setModelName(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="modelFile">Upload da Foto</Label>
                      <Input id="modelFile" type="file" accept="image/*" onChange={(e) => handleModelFileUpload(e, false)} disabled={uploadingCover} />
                      {uploadingCover && (
                        <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                          <div className="bg-primary h-2.5 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                        </div>
                      )}
                      {modelImage && !uploadingCover && (
                        <div className="mt-2 w-full h-48 bg-muted rounded-xl overflow-hidden border border-border relative">
                          <img src={modelImage} className="w-full h-full object-cover" alt="Preview da Modelo" />
                        </div>
                      )}
                    </div>
                    <Button type="submit" className="w-full mt-4" disabled={createModelMut.isPending || !modelName || !modelImage}>
                      {createModelMut.isPending ? "Adicionando..." : "Adicionar"}
                    </Button>
                  </form>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  <h2 className="text-xl font-semibold mb-4">Modelos Cadastradas ({starModels.length})</h2>
                  {starModels.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 bg-muted/30 rounded-xl border border-dashed border-border text-center space-y-4">
                      <p className="text-muted-foreground">O banco de dados de modelos está vazio.</p>
                      <Button onClick={handleImportDefaults} variant="outline" className="gap-2">
                        <Download className="w-4 h-4" />
                        Puxar Modelos Padrão do Site (Importar)
                      </Button>
                      <p className="text-xs text-muted-foreground max-w-sm mt-2">
                        Como você está começando agora, clique para importar a Mari Ávila, Mirella, etc para dentro do painel para que você possa alterar a foto delas ou apagá-las e adicionar novas.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {starModels.map((model) => (
                        <div key={model.id} className="border border-border bg-card rounded-xl overflow-hidden relative group">
                          <img src={model.image_url} alt={model.name} className="w-full aspect-[3/4] object-cover" />
                          <div className="p-3">
                            <h3 className="font-bold text-center">{model.name}</h3>
                          </div>
                          <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full shadow-lg" onClick={() => openEditModel(model)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full shadow-lg" onClick={() => handleDeleteModel(model.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Edit Channel Dialog */}
        <Dialog open={!!editingChannel} onOpenChange={(open) => !open && setEditingChannel(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Editar Categoria</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nome da Categoria</Label>
                <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Input value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Upload da Foto de Apresentação</Label>
                <div className="flex flex-col gap-3">
                  <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, true)} disabled={uploadingCover} />
                  {uploadingCover && (
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div className="bg-primary h-1.5 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                  )}
                  {editCoverUrl && (
                    <div className="mt-2 w-full h-32 bg-muted rounded-xl overflow-hidden border border-border">
                      <img src={editCoverUrl} className="w-full h-full object-cover relative z-10" alt="Preview da Categoria" />
                      {uploadingCover && <div className="absolute inset-0 bg-background/50 z-20 flex items-center justify-center backdrop-blur-sm"><span className="font-bold">{uploadProgress}%</span></div>}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleSaveEdit} disabled={!editTitle || !editDescription || updateChannelMut.isPending} className="w-full">
                {updateChannelMut.isPending ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Model Dialog */}
        <Dialog open={!!editingModel} onOpenChange={(open) => !open && setEditingModel(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Editar Modelo</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nome da Modelo</Label>
                <Input value={editModelName} onChange={(e) => setEditModelName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Upload da Foto</Label>
                <div className="flex flex-col gap-3">
                  <Input type="file" accept="image/*" onChange={(e) => handleModelFileUpload(e, true)} disabled={uploadingCover} />
                  {uploadingCover && (
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div className="bg-primary h-1.5 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                  )}
                  {editModelImage && (
                    <div className="mt-2 w-full h-48 bg-muted rounded-xl overflow-hidden border border-border relative">
                      <img src={editModelImage} className="w-full h-full object-cover relative z-10" alt="Preview da Modelo" />
                      {uploadingCover && <div className="absolute inset-0 bg-background/50 z-20 flex items-center justify-center backdrop-blur-sm"><span className="font-bold">{uploadProgress}%</span></div>}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleSaveModelEdit} disabled={!editModelName || !editModelImage || updateModelMut.isPending} className="w-full">
                {updateModelMut.isPending ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Manage VIP Plan Dialog */}
        <Dialog open={!!upgradingUser} onOpenChange={(open) => !open && setUpgradingUser(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Gerenciar Plano VIP</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                Escolha qual plano deseja conceder para o usuário <strong>{upgradingUser?.name}</strong>:
              </p>
              <div className="grid gap-3">
                <Button onClick={() => handleAssignPlan(upgradingUser?.email, "Mensal")} variant="outline" className="justify-start">Plano Mensal (30 dias)</Button>
                <Button onClick={() => handleAssignPlan(upgradingUser?.email, "Trimestral")} variant="outline" className="justify-start">Plano Trimestral (90 dias)</Button>
                <Button onClick={() => handleAssignPlan(upgradingUser?.email, "Vitalício")} variant="outline" className="justify-start border-primary text-primary hover:bg-primary/10">Plano Vitalício (Acesso para sempre)</Button>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setUpgradingUser(null)}>Cancelar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
      <Footer />
    </div>
  );
};

export default AdminPanel;
