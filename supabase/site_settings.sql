-- ============================================================
-- Site Settings Table
-- Run this in Supabase SQL Editor after schema.sql
-- ============================================================

CREATE TABLE public.site_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- single-row table
  site_name TEXT NOT NULL DEFAULT 'ServiceSeeker',
  tagline TEXT,
  logo_url TEXT,
  primary_color TEXT NOT NULL DEFAULT '#3b82f6',
  border_radius TEXT NOT NULL DEFAULT '0.5',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert the default row
INSERT INTO public.site_settings (id, site_name, tagline, logo_url, primary_color, border_radius)
VALUES (1, 'ServiceSeeker', 'Find trusted local professionals', NULL, '#3b82f6', '0.5')
ON CONFLICT (id) DO NOTHING;

-- Only admins can read/write site settings
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site settings"
  ON public.site_settings FOR SELECT
  USING (true);

CREATE POLICY "Only admins can update site settings"
  ON public.site_settings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Auto-update updated_at
CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
