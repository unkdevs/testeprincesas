
CREATE TABLE public.star_models (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.star_models ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read star_models" ON public.star_models FOR SELECT USING (true);
CREATE POLICY "Allow all insert star_models" ON public.star_models FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update star_models" ON public.star_models FOR UPDATE USING (true);
CREATE POLICY "Allow all delete star_models" ON public.star_models FOR DELETE USING (true);
