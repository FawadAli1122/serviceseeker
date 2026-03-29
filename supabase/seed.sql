-- ============================================================
-- Seed Data for ServiceSeeker
-- Run AFTER schema.sql and rls.sql
-- ============================================================

-- Insert default service categories
INSERT INTO public.categories (name, slug, icon, description) VALUES
  ('Plumbing', 'plumbing', '🔧', 'Pipe repairs, installations, drain cleaning, and water heater services'),
  ('Electrical', 'electrical', '⚡', 'Wiring, panel upgrades, outlet installation, and lighting services'),
  ('Cleaning', 'cleaning', '🧹', 'Home and office deep cleaning, carpet cleaning, and janitorial services'),
  ('Carpentry', 'carpentry', '🪚', 'Furniture repair, custom woodwork, cabinets, and flooring'),
  ('Painting', 'painting', '🎨', 'Interior and exterior painting, wall finishing, and decorating'),
  ('HVAC', 'hvac', '❄️', 'Heating, cooling, ventilation, and air conditioning services'),
  ('Landscaping', 'landscaping', '🌿', 'Lawn care, gardening, tree trimming, and landscape design'),
  ('Moving', 'moving', '📦', 'Local and long-distance moving, packing, and storage solutions'),
  ('Pest Control', 'pest-control', '🐛', 'Extermination, prevention, and wildlife removal services'),
  ('Handyman', 'handyman', '🔨', 'General repairs, furniture assembly, and home maintenance'),
  ('IT & Tech', 'it-tech', '💻', 'Computer repair, network setup, smart home installation'),
  ('Tutoring', 'tutoring', '📚', 'Academic tutoring, test prep, and skill-based learning'),
  ('Photography', 'photography', '📷', 'Event, portrait, real estate, and commercial photography'),
  ('Catering', 'catering', '🍽️', 'Event catering, meal prep, and private chef services'),
  ('Beauty & Wellness', 'beauty-wellness', '💆', 'Hair, nails, massage, skincare, and personal care services')
ON CONFLICT (slug) DO NOTHING;

-- NOTE: To create the first admin user:
-- 1. Register normally through the app UI
-- 2. Then run this SQL, replacing the email:
--
-- UPDATE public.profiles
-- SET role = 'admin'
-- WHERE email = 'your-admin@example.com';
