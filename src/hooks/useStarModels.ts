import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DbStarModel {
  id: string;
  name: string;
  image_url: string;
  sort_order: number;
  created_at: string;
}

export function useStarModels() {
  return useQuery({
    queryKey: ["star_models"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("star_models")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as DbStarModel[];
    },
  });
}

export function useCreateStarModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, image_url }: { name: string; image_url: string }) => {
      const { data, error } = await supabase
        .from("star_models")
        .insert({ name, image_url })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["star_models"] }),
  });
}

export function useUpdateStarModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name, image_url }: { id: string; name: string; image_url: string }) => {
      const { error } = await supabase
        .from("star_models")
        .update({ name, image_url })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["star_models"] }),
  });
}

export function useDeleteStarModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("star_models").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["star_models"] }),
  });
}
