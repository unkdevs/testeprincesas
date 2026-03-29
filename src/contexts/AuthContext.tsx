import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import initialDbData from "@/data.json";
import esterMuniz from "@/assets/ester-muniz.jpg";
import mariAvila from "@/assets/mari-avila.jpg";
import mcMirella from "@/assets/mc-mirella.png";
import kerolayChaves from "@/assets/kerolay-chaves.webp";
import amiichan from "@/assets/amiichan.png";
import kinechan from "@/assets/kinechan.jpg";

interface User {
  id: string;
  name: string;
  email: string;
  hasPaid: boolean;
  isAdmin: boolean;
  planName?: string;
  planExpiresAt?: number | null;
}

export interface Channel {
  id: string;
  title: string;
  description: string;
  date: string;
  coverMedia?: PostMedia;
}

export interface PostMedia {
  url: string;
  type: "photo" | "video";
  idbKey?: string;
}

export interface StarModel {
  id: string;
  name: string;
  image: string;
}

export interface Post {
  id: string;
  channelId: string;
  text?: string;
  media?: PostMedia[];
  mediaUrl?: string;
  mediaType?: "photo" | "video";
  timestamp: number;
}

interface AuthContextType {
  user: User | null;
  channels: Channel[];
  posts: Post[];
  login: (emailOrName: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  upgradeUser?: (email: string, planName: string) => Promise<void>;
  addChannel: (channel: Omit<Channel, "id" | "date">) => void;
  deleteChannel: (id: string) => void;
  editChannel: (id: string, updates: Partial<Omit<Channel, "id" | "date">>) => void;
  addPost: (post: Omit<Post, "id" | "timestamp">) => void;
  deletePost: (id: string) => void;
  starModels: StarModel[];
  addStarModel: (model: Omit<StarModel, "id">) => void;
  editStarModel: (id: string, updates: Partial<Omit<StarModel, "id">>) => void;
  deleteStarModel: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- NATIVE IDB STORAGE (PERSISTENCE WITHOUT SIZE LIMITS) ---
const IDB_NAME = 'FanSiteDB';
const STORE_NAME = 'media_store';

function initDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = (e: any) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = (e: any) => resolve(e.target.result);
    request.onerror = () => reject('IDB Error');
  });
}

export async function saveMediaObj(key: string, blob: Blob) {
  try {
    const db = await initDB();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject();
    });
  } catch (err) {
    console.warn("Storage warning:", err);
  }
}

export async function getMediaObj(key: string): Promise<Blob | null> {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    return null;
  }
}
// -----------------------------------------------------------

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [starModels, setStarModels] = useState<StarModel[]>([]);

  const fetchProfile = async (authUser: any) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', authUser.id).single();
    if (data) {
      setUser({
        id: authUser.id,
        name: data.name || authUser.email.split('@')[0],
        email: authUser.email,
        hasPaid: data.is_vip,
        isAdmin: data.is_admin,
        planName: data.plan_name,
        planExpiresAt: data.plan_expires_at ? new Date(data.plan_expires_at).getTime() : null
      });
    } else {
      setUser({ id: authUser.id, name: authUser.email.split('@')[0], email: authUser.email, hasPaid: false, isAdmin: false });
    }
  };

  useEffect(() => {
    // Initialize Supabase Auth session
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) await fetchProfile(session.user);
      
      supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await fetchProfile(session.user);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      });
    };
    initAuth();
    
    // Check local storage for mock fallback admin session
    const storedUser = localStorage.getItem("fan_site_user");
    if (storedUser && JSON.parse(storedUser).id === "admin") {
      setUser(JSON.parse(storedUser));
    }

    // Load channels
    const storedChannels = localStorage.getItem("fan_site_channels");
    if (storedChannels) {
      setChannels(JSON.parse(storedChannels));
    } else if (initialDbData.channels && initialDbData.channels.length > 0) {
      setChannels(initialDbData.channels);
      localStorage.setItem("fan_site_channels", JSON.stringify(initialDbData.channels));
    } else {
      // Mock initial channel
      const initialChannels: Channel[] = [
        { id: "1", title: "Conteúdo Exclusivo #1", description: "Vídeos incríveis dos bastidores", date: "12/03/2026" },
        { id: "2", title: "Ensaio Fotográfico", description: "Ensaio completo na praia", date: "13/03/2026" }
      ];
      setChannels(initialChannels);
      localStorage.setItem("fan_site_channels", JSON.stringify(initialChannels));
    }

    // Load posts
    const storedPosts = localStorage.getItem("fan_site_posts");
    if (storedPosts) {
      setPosts(JSON.parse(storedPosts));
    } else if (initialDbData.posts && initialDbData.posts.length > 0) {
      // Restore parsing for db posts
      setPosts(initialDbData.posts);
      localStorage.setItem("fan_site_posts", JSON.stringify(initialDbData.posts));
    } else {
      const initialPosts: Post[] = [
        { id: "1", channelId: "1", text: "Bem-vindos ao meu primeiro conteúdo VIP! Espero que gostem 🔥", timestamp: Date.now() - 1000000 },
        { id: "2", channelId: "2", text: "Olha só esse ensaio incrível que fizemos ontem!", timestamp: Date.now() - 500000 }
      ];
      setPosts(initialPosts);
      localStorage.setItem("fan_site_posts", JSON.stringify(initialPosts));
    }

    // Load Star Models
    const storedModels = localStorage.getItem("fan_site_models");
    if (storedModels) {
      setStarModels(JSON.parse(storedModels));
    } else if (initialDbData.models && initialDbData.models.length > 0) {
      setStarModels(initialDbData.models);
      localStorage.setItem("fan_site_models", JSON.stringify(initialDbData.models));
    } else {
      const initialModels = [
        { id: "1", name: "Ester Muniz", image: esterMuniz },
        { id: "2", name: "Mari Ávila", image: mariAvila },
        { id: "3", name: "Mc Mirella", image: mcMirella },
        { id: "4", name: "Kerolay Chaves", image: kerolayChaves },
        { id: "5", name: "Amiichan", image: amiichan },
        { id: "6", name: "Kinechan", image: kinechan },
      ];
      setStarModels(initialModels);
      localStorage.setItem("fan_site_models", JSON.stringify(initialModels));
    }
  }, []);

  const login = async (emailOrName: string, password: string) => {
    // Hardcoded Admin fallback
    if ((emailOrName === "muriloporte@icloud.com" && password === "Murilo90") || (emailOrName === "1" && password === "1")) {
      const adminUser: User = { id: "admin", name: "Admin", email: "muriloporte@icloud.com", hasPaid: true, isAdmin: true };
      setUser(adminUser);
      localStorage.setItem("fan_site_user", JSON.stringify(adminUser));
      toast.success("Login de Administrador local (Mock)");
      return true;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailOrName,
      password,
    });
    
    if (error) {
      toast.error(error.message);
      return false;
    }
    
    if (data.user) await fetchProfile(data.user);
    toast.success("Login realizado com sucesso!");
    return true;
  };

  const register = async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } }
    });
    
    if (error) {
      toast.error(error.message);
      return false;
    }
    
    toast.success("Conta criada no banco de dados!");
    if (data.user) await fetchProfile(data.user);
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    localStorage.removeItem("fan_site_user");
  };

  const upgradeUser = async (email: string, planName: string) => {
    let expiresAt: string | null = null;
    if (planName === "Mensal") expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    else if (planName === "Trimestral") expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();

    const { error } = await supabase.from('profiles').update({
      is_vip: true, 
      plan_name: planName, 
      plan_expires_at: expiresAt
    }).eq('email', email);

    if (error) {
      toast.error("Erro ao atualizar status VIP no banco: " + error.message);
      return;
    }
    
    toast.success(`Plano ${planName} concedido com sucesso para ${email}!`);
    if (user && user.email === email) {
      setUser({ ...user, hasPaid: true, planName, planExpiresAt: expiresAt ? new Date(expiresAt).getTime() : null });
    }
  };

  const addChannel = (channel: Omit<Channel, "id" | "date">) => {
    const newChannel: Channel = {
      ...channel,
      id: Date.now().toString(),
      date: new Date().toLocaleDateString("pt-BR")
    };
    const updated = [...channels, newChannel];
    setChannels(updated);
    localStorage.setItem("fan_site_channels", JSON.stringify(updated));
    toast.success("Aba criada com sucesso!");
  };

  const deleteChannel = (id: string) => {
    const updated = channels.filter(c => c.id !== id);
    setChannels(updated);
    localStorage.setItem("fan_site_channels", JSON.stringify(updated));
    toast.success("Aba removida!");
  };

  const editChannel = (id: string, updates: Partial<Omit<Channel, "id" | "date">>) => {
    const updated = channels.map(c => c.id === id ? { ...c, ...updates } : c);
    setChannels(updated);
    localStorage.setItem("fan_site_channels", JSON.stringify(updated));
    toast.success("Categoria atualizada com sucesso!");
  };

  const addPost = (post: Omit<Post, "id" | "timestamp">) => {
    const newPost: Post = {
      ...post,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };
    let updated = [...posts, newPost];

    // Auto-strip huge base64 strings if present to rescue memory limits
    updated = updated.map(p => ({
      ...p,
      media: p.media?.map(m => m.url.length > 50000 && m.idbKey ? { ...m, url: "" } : m)
    }));

    try {
      setPosts(updated);
      localStorage.setItem("fan_site_posts", JSON.stringify(updated));
    } catch (err) {
      console.warn("Local storage memory limit reached. Attempting emergency purge of big strings...");
      updated = updated.map(p => ({
         ...p,
         media: p.media?.map(m => m.url.length > 1000 ? { ...m, url: "error_purged" } : m)
      }));
      setPosts(updated);
      localStorage.setItem("fan_site_posts", JSON.stringify(updated));
    }
  };

  const deletePost = (id: string) => {
    const updated = posts.filter(p => p.id !== id);
    setPosts(updated);
    localStorage.setItem("fan_site_posts", JSON.stringify(updated));
  };

  const addStarModel = (model: Omit<StarModel, "id">) => {
    const newModel = { ...model, id: Date.now().toString() };
    const updated = [...starModels, newModel];
    setStarModels(updated);
    localStorage.setItem("fan_site_models", JSON.stringify(updated));
    toast.success("Modelo adicionada com sucesso!");
  };

  const editStarModel = (id: string, updates: Partial<Omit<StarModel, "id">>) => {
    const updated = starModels.map(m => m.id === id ? { ...m, ...updates } : m);
    setStarModels(updated);
    localStorage.setItem("fan_site_models", JSON.stringify(updated));
    toast.success("Dados da modelo atualizados!");
  };

  const deleteStarModel = (id: string) => {
    const updated = starModels.filter(m => m.id !== id);
    setStarModels(updated);
    localStorage.setItem("fan_site_models", JSON.stringify(updated));
    toast.success("Modelo removida!");
  };

  return (
    <AuthContext.Provider value={{ user, channels, posts, starModels, login, register, logout, upgradeUser, addChannel, deleteChannel, editChannel, addPost, deletePost, addStarModel, editStarModel, deleteStarModel }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
