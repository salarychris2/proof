-- Remove overly permissive service role policy on submissions table
-- The edge function uses service_role key which bypasses RLS, so this policy is unnecessary
-- Removing it prevents potential exploitation while maintaining edge function functionality

DROP POLICY IF EXISTS "Service can update submissions" ON public.submissions;