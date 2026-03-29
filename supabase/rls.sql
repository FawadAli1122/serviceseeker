-- ============================================================
-- Row Level Security Policies
-- Run AFTER schema.sql in Supabase SQL Editor
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.category_requests ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- ============================================================
-- PROFILES POLICIES
-- ============================================================
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can update any profile" ON public.profiles
  FOR UPDATE USING (is_admin());

-- ============================================================
-- CATEGORIES POLICIES
-- ============================================================
CREATE POLICY "Categories viewable by everyone" ON public.categories
  FOR SELECT USING (TRUE);

CREATE POLICY "Only admins can manage categories" ON public.categories
  FOR ALL USING (is_admin());

-- ============================================================
-- SERVICE PROVIDERS POLICIES
-- ============================================================
CREATE POLICY "Approved providers viewable by everyone" ON public.service_providers
  FOR SELECT USING (status = 'approved' OR auth.uid() = user_id OR is_admin());

CREATE POLICY "Authenticated users can create provider profile" ON public.service_providers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own provider profile" ON public.service_providers
  FOR UPDATE USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Admins can delete provider profiles" ON public.service_providers
  FOR DELETE USING (is_admin());

-- ============================================================
-- JOB LISTINGS POLICIES
-- ============================================================
CREATE POLICY "Active listings viewable by everyone" ON public.job_listings
  FOR SELECT USING (status = 'active' OR auth.uid() = user_id OR is_admin());

CREATE POLICY "Authenticated users can create listings" ON public.job_listings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own listings" ON public.job_listings
  FOR UPDATE USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can delete own listings" ON public.job_listings
  FOR DELETE USING (auth.uid() = user_id OR is_admin());

-- ============================================================
-- REVIEWS POLICIES
-- ============================================================
CREATE POLICY "Visible reviews viewable by everyone" ON public.reviews
  FOR SELECT USING (is_visible = TRUE OR auth.uid() = user_id OR is_admin());

CREATE POLICY "Authenticated users can create reviews" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update reviews" ON public.reviews
  FOR UPDATE USING (is_admin());

CREATE POLICY "Admins can delete reviews" ON public.reviews
  FOR DELETE USING (is_admin());

-- ============================================================
-- CONVERSATIONS POLICIES
-- ============================================================
CREATE POLICY "Users can view own conversations" ON public.conversations
  FOR SELECT USING (auth.uid() = user1_id OR auth.uid() = user2_id OR is_admin());

CREATE POLICY "Users can create conversations" ON public.conversations
  FOR INSERT WITH CHECK (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Users can update own conversations" ON public.conversations
  FOR UPDATE USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- ============================================================
-- MESSAGES POLICIES
-- ============================================================
CREATE POLICY "Users can view messages in their conversations" ON public.messages
  FOR SELECT USING (
    is_admin() OR
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.user1_id = auth.uid() OR c.user2_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages in their conversations" ON public.messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.user1_id = auth.uid() OR c.user2_id = auth.uid())
    )
  );

CREATE POLICY "Users can mark messages as read" ON public.messages
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.user1_id = auth.uid() OR c.user2_id = auth.uid())
    )
  );

-- ============================================================
-- INQUIRIES POLICIES
-- ============================================================
CREATE POLICY "Anyone can create inquiries" ON public.inquiries
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Provider owners and admins can view inquiries" ON public.inquiries
  FOR SELECT USING (
    is_admin() OR
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.service_providers sp
      WHERE sp.id = provider_id AND sp.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can update inquiries" ON public.inquiries
  FOR UPDATE USING (
    is_admin() OR
    EXISTS (
      SELECT 1 FROM public.service_providers sp
      WHERE sp.id = provider_id AND sp.user_id = auth.uid()
    )
  );

-- ============================================================
-- CATEGORY REQUESTS POLICIES
-- ============================================================
CREATE POLICY "Users can view own category requests" ON public.category_requests
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Authenticated users can create category requests" ON public.category_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update category requests" ON public.category_requests
  FOR UPDATE USING (is_admin());
