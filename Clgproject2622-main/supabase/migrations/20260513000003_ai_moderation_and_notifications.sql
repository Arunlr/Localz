-- Migration: AI Moderation, Flagged Status, Notifications & Security Hardening
-- Safe / non-destructive additive migration for LOCALZ

-- 1. Expand verifications.status to include 'flagged' and store AI risk assessment metadata
ALTER TABLE public.verifications
  DROP CONSTRAINT IF EXISTS verifications_status_check;

ALTER TABLE public.verifications
  ADD CONSTRAINT verifications_status_check
  CHECK (status IN ('pending', 'approved', 'rejected', 'flagged'));

ALTER TABLE public.verifications
  ADD COLUMN IF NOT EXISTS ai_risk_score INTEGER DEFAULT 0 CHECK (ai_risk_score >= 0 AND ai_risk_score <= 100),
  ADD COLUMN IF NOT EXISTS ai_reasons JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS ai_provider TEXT DEFAULT 'heuristic',
  ADD COLUMN IF NOT EXISTS ai_analyzed_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS moderated_by UUID REFERENCES public.profiles(id),
  ADD COLUMN IF NOT EXISTS moderated_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS moderation_note TEXT;

-- Prevent duplicate reviews by the same user on the same place
CREATE UNIQUE INDEX IF NOT EXISTS idx_verifications_unique_user_place
  ON public.verifications (user_id, place_id);

-- Prevent duplicate credit transactions for the same verification
CREATE UNIQUE INDEX IF NOT EXISTS idx_credit_tx_unique_verification_earned
  ON public.credit_transactions (user_id, related_verification_id)
  WHERE type = 'earned' AND related_verification_id IS NOT NULL;

-- 2. Persistent Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('moderation', 'reward', 'system', 'task')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  related_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can mark own notifications read" ON public.notifications;
CREATE POLICY "Users can mark own notifications read"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Verification Requests table (for user-submitted place verification requests)
CREATE TABLE IF NOT EXISTS public.verification_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  place_name TEXT NOT NULL,
  place_type TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT,
  priorities JSONB DEFAULT '[]'::jsonb,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_requests_user
  ON public.verification_requests (user_id, created_at DESC);

ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own verification requests" ON public.verification_requests;
CREATE POLICY "Users can view own verification requests"
  ON public.verification_requests FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own verification requests" ON public.verification_requests;
CREATE POLICY "Users can create own verification requests"
  ON public.verification_requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 4. Admin Helper & RLS Policies for Moderation
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

DROP POLICY IF EXISTS "Admins can moderate verifications" ON public.verifications;
CREATE POLICY "Admins can moderate verifications"
  ON public.verifications FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can view all credit transactions" ON public.credit_transactions;
CREATE POLICY "Admins can view all credit transactions"
  ON public.credit_transactions FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage profiles" ON public.profiles;
CREATE POLICY "Admins can manage profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
