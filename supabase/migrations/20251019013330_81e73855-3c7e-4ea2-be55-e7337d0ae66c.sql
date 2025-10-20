-- Add UPDATE policy for submissions table to allow service role to update validation status
-- The edge function needs to update submissions with Hedera data

CREATE POLICY "Service can update submissions"
ON public.submissions
FOR UPDATE
TO service_role
USING (true)
WITH CHECK (true);