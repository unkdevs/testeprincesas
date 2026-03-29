import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DbPost {
  id: string;
  channel_id: string;
  text: string | null;
  created_at: string;
  post_media: DbPostMedia[];
}

export interface DbPostMedia {
  id: string;
  post_id: string;
  url: string;
  media_type: string;
  sort_order: number;
}

export interface DbChannel {
  id: string;
  title: string;
  description: string;
  cover_url: string | null;
  cover_type: string | null;
  created_at: string;
}

export function useChannels() {
  return useQuery({
    queryKey: ["channels"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("channels")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as DbChannel[];
    },
  });
}

export function useChannelPosts(channelId: string | undefined) {
  return useQuery({
    queryKey: ["posts", channelId],
    enabled: !!channelId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("*, post_media(*)")
        .eq("channel_id", channelId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as DbPost[];
    },
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      channelId,
      text,
      media,
    }: {
      channelId: string;
      text?: string;
      media?: { url: string; media_type: string }[];
    }) => {
      const { data: post, error } = await supabase
        .from("posts")
        .insert({ channel_id: channelId, text: text || null })
        .select()
        .single();
      if (error) throw error;

      if (media && media.length > 0) {
        const mediaRows = media.map((m, i) => ({
          post_id: post.id,
          url: m.url,
          media_type: m.media_type,
          sort_order: i,
        }));
        const { error: mErr } = await supabase.from("post_media").insert(mediaRows);
        if (mErr) throw mErr;
      }
      return post;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["posts", vars.channelId] });
    },
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ postId, channelId }: { postId: string; channelId: string }) => {
      const { error } = await supabase.from("posts").delete().eq("id", postId);
      if (error) throw error;
      return channelId;
    },
    onSuccess: (channelId) => {
      qc.invalidateQueries({ queryKey: ["posts", channelId] });
    },
  });
}

export function useCreateChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ title, description, cover_url }: { title: string; description: string; cover_url?: string }) => {
      const { data, error } = await supabase
        .from("channels")
        .insert({ title, description, cover_url: cover_url || null })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["channels"] });
    },
  });
}

export function useDeleteChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("channels").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["channels"] });
    },
  });
}

export function useUpdateChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, title, description, cover_url }: { id: string; title: string; description: string; cover_url?: string }) => {
      const { error } = await supabase
        .from("channels")
        .update({ title, description, cover_url: cover_url || null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["channels"] });
    },
  });
}
