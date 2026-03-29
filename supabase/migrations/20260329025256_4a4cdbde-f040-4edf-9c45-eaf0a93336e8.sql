
-- Channels table
CREATE TABLE public.channels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cover_url TEXT,
  cover_type TEXT DEFAULT 'photo',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Posts table
CREATE TABLE public.posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  text TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Post media table (supports multiple media per post)
CREATE TABLE public.post_media (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'photo',
  sort_order INT NOT NULL DEFAULT 0
);

-- Disable RLS for now (public content site managed by admin)
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_media ENABLE ROW LEVEL SECURITY;

-- Public read for all
CREATE POLICY "Public read channels" ON public.channels FOR SELECT USING (true);
CREATE POLICY "Public read posts" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Public read post_media" ON public.post_media FOR SELECT USING (true);

-- Public insert/update/delete (admin-only enforced at app level for now)
CREATE POLICY "Allow all insert channels" ON public.channels FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update channels" ON public.channels FOR UPDATE USING (true);
CREATE POLICY "Allow all delete channels" ON public.channels FOR DELETE USING (true);

CREATE POLICY "Allow all insert posts" ON public.posts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update posts" ON public.posts FOR UPDATE USING (true);
CREATE POLICY "Allow all delete posts" ON public.posts FOR DELETE USING (true);

CREATE POLICY "Allow all insert post_media" ON public.post_media FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update post_media" ON public.post_media FOR UPDATE USING (true);
CREATE POLICY "Allow all delete post_media" ON public.post_media FOR DELETE USING (true);
