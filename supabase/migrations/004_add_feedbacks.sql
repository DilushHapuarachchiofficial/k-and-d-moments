-- ==============================================================================
-- K & D Moments — Customer Feedbacks, Reactions & Admin Moderation
-- Run in Supabase SQL Editor. Safe to re-run (uses IF NOT EXISTS / OR REPLACE).
-- ==============================================================================

-- ---------- FEEDBACKS TABLE ----------
CREATE TABLE IF NOT EXISTS public.feedbacks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL CHECK (char_length(btrim(customer_name)) BETWEEN 2 AND 100),
  customer_email TEXT NOT NULL CHECK (char_length(btrim(customer_email)) BETWEEN 5 AND 160),
  message TEXT NOT NULL CHECK (char_length(btrim(message)) BETWEEN 5 AND 1000),
  likes_count INT NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
  dislikes_count INT NOT NULL DEFAULT 0 CHECK (dislikes_count >= 0),
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- VISITOR REACTIONS TABLE (Prevents duplicate/spam voting) ----------
CREATE TABLE IF NOT EXISTS public.feedback_reactions (
  feedback_id UUID NOT NULL REFERENCES public.feedbacks(id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL CHECK (char_length(btrim(visitor_id)) BETWEEN 8 AND 120),
  reaction TEXT NOT NULL CHECK (reaction IN ('like', 'dislike')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (feedback_id, visitor_id)
);

-- ---------- INDEXES ----------
CREATE INDEX IF NOT EXISTS idx_feedbacks_visible_created
  ON public.feedbacks (is_visible, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_feedback_reactions_feedback
  ON public.feedback_reactions (feedback_id);

-- ---------- ROW LEVEL SECURITY ----------
ALTER TABLE public.feedbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_reactions ENABLE ROW LEVEL SECURITY;

-- Public visitors CANNOT read customer emails or modify tables directly.
-- All public reads/submissions/reactions go strictly through the safe RPCs below.
DROP POLICY IF EXISTS "Admin read all feedbacks" ON public.feedbacks;
DROP POLICY IF EXISTS "Admin update feedbacks" ON public.feedbacks;
DROP POLICY IF EXISTS "Admin delete feedbacks" ON public.feedbacks;
DROP POLICY IF EXISTS "Admin read feedback reactions" ON public.feedback_reactions;

CREATE POLICY "Admin read all feedbacks" ON public.feedbacks
  FOR SELECT TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "Admin update feedbacks" ON public.feedbacks
  FOR UPDATE TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admin delete feedbacks" ON public.feedbacks
  FOR DELETE TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "Admin read feedback reactions" ON public.feedback_reactions
  FOR SELECT TO authenticated
  USING (public.is_active_admin());

-- Explicit grants (keeping anon completely blocked from raw tables)
REVOKE ALL ON TABLE public.feedbacks FROM anon;
REVOKE ALL ON TABLE public.feedback_reactions FROM anon;

GRANT SELECT, UPDATE, DELETE ON TABLE public.feedbacks TO authenticated;
GRANT SELECT ON TABLE public.feedback_reactions TO authenticated;
GRANT ALL ON TABLE public.feedbacks TO service_role;
GRANT ALL ON TABLE public.feedback_reactions TO service_role;

-- ---------- SAFE PUBLIC RPC: LIST VISIBLE FEEDBACKS (NO EMAILS) ----------
CREATE OR REPLACE FUNCTION public.get_public_feedbacks(p_visitor_id TEXT DEFAULT NULL)
RETURNS TABLE (
  id UUID,
  customer_name TEXT,
  message TEXT,
  likes_count INT,
  dislikes_count INT,
  created_at TIMESTAMPTZ,
  my_reaction TEXT
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    f.id,
    f.customer_name,
    f.message,
    f.likes_count,
    f.dislikes_count,
    f.created_at,
    r.reaction AS my_reaction
  FROM public.feedbacks f
  LEFT JOIN public.feedback_reactions r
    ON r.feedback_id = f.id
   AND NULLIF(btrim(COALESCE(p_visitor_id, '')), '') IS NOT NULL
   AND r.visitor_id = btrim(p_visitor_id)
  WHERE f.is_visible = true
  ORDER BY f.created_at DESC;
$$;

-- ---------- SAFE PUBLIC RPC: SUBMIT FEEDBACK ----------
CREATE OR REPLACE FUNCTION public.submit_feedback(
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_message TEXT
)
RETURNS TABLE (
  id UUID,
  customer_name TEXT,
  message TEXT,
  likes_count INT,
  dislikes_count INT,
  created_at TIMESTAMPTZ,
  my_reaction TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT := btrim(COALESCE(p_customer_name, ''));
  v_email TEXT := lower(btrim(COALESCE(p_customer_email, '')));
  v_message TEXT := btrim(COALESCE(p_message, ''));
  v_row public.feedbacks;
BEGIN
  IF char_length(v_name) < 2 OR char_length(v_name) > 100 THEN
    RAISE EXCEPTION 'Please enter your name (2–100 characters).';
  END IF;

  IF char_length(v_email) < 5 OR char_length(v_email) > 160
     OR v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' THEN
    RAISE EXCEPTION 'Please enter a valid email address.';
  END IF;

  IF char_length(v_message) < 5 OR char_length(v_message) > 1000 THEN
    RAISE EXCEPTION 'Please share a short message (5–1000 characters).';
  END IF;

  INSERT INTO public.feedbacks (customer_name, customer_email, message, is_visible)
  VALUES (v_name, v_email, v_message, true)
  RETURNING * INTO v_row;

  RETURN QUERY
  SELECT
    v_row.id,
    v_row.customer_name,
    v_row.message,
    v_row.likes_count,
    v_row.dislikes_count,
    v_row.created_at,
    NULL::TEXT AS my_reaction;
END;
$$;

-- ---------- SAFE PUBLIC RPC: LIKE / DISLIKE TOGGLE ----------
CREATE OR REPLACE FUNCTION public.react_to_feedback(
  p_feedback_id UUID,
  p_visitor_id TEXT,
  p_reaction TEXT
)
RETURNS TABLE (
  id UUID,
  likes_count INT,
  dislikes_count INT,
  my_reaction TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_visitor TEXT := btrim(COALESCE(p_visitor_id, ''));
  v_target TEXT := lower(btrim(COALESCE(p_reaction, '')));
  v_existing TEXT;
  v_final TEXT;
  v_likes INT;
  v_dislikes INT;
BEGIN
  IF char_length(v_visitor) < 8 OR char_length(v_visitor) > 120 THEN
    RAISE EXCEPTION 'Invalid visitor session.';
  END IF;

  IF v_target NOT IN ('like', 'dislike', 'none') THEN
    RAISE EXCEPTION 'Invalid reaction.';
  END IF;

  -- Lock the feedback row so concurrent reactions never drift counts
  PERFORM 1
  FROM public.feedbacks f
  WHERE f.id = p_feedback_id
    AND f.is_visible = true
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Feedback not found or is no longer available.';
  END IF;

  SELECT fr.reaction INTO v_existing
  FROM public.feedback_reactions fr
  WHERE fr.feedback_id = p_feedback_id
    AND fr.visitor_id = v_visitor;

  IF v_target = 'none' OR v_existing = v_target THEN
    DELETE FROM public.feedback_reactions fr
    WHERE fr.feedback_id = p_feedback_id
      AND fr.visitor_id = v_visitor;
    v_final := NULL;
  ELSE
    INSERT INTO public.feedback_reactions (feedback_id, visitor_id, reaction, updated_at)
    VALUES (p_feedback_id, v_visitor, v_target, now())
    ON CONFLICT (feedback_id, visitor_id)
    DO UPDATE SET reaction = EXCLUDED.reaction, updated_at = now();
    v_final := v_target;
  END IF;

  SELECT
    COUNT(*) FILTER (WHERE fr.reaction = 'like')::INT,
    COUNT(*) FILTER (WHERE fr.reaction = 'dislike')::INT
  INTO v_likes, v_dislikes
  FROM public.feedback_reactions fr
  WHERE fr.feedback_id = p_feedback_id;

  UPDATE public.feedbacks f
  SET likes_count = v_likes,
      dislikes_count = v_dislikes,
      updated_at = now()
  WHERE f.id = p_feedback_id;

  RETURN QUERY
  SELECT p_feedback_id, v_likes, v_dislikes, v_final;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_feedbacks(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_feedback(TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.react_to_feedback(UUID, TEXT, TEXT) TO anon, authenticated;

-- Optional: Enable Realtime updates on feedbacks (RLS ensures only admins see private emails)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'feedbacks'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.feedbacks;
  END IF;
END $$;
