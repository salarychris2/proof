-- Add RLS policies for certifications table

-- Allow farmers to insert certifications for their own submissions
CREATE POLICY "Farmers can create certifications for their submissions"
ON public.certifications
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.submissions
    WHERE submissions.id = certifications.submission_id
    AND submissions.farmer_id = auth.uid()
  )
);

-- Allow farmers to update certifications for their own submissions
CREATE POLICY "Farmers can update their certifications"
ON public.certifications
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.submissions
    WHERE submissions.id = certifications.submission_id
    AND submissions.farmer_id = auth.uid()
  )
);

-- Keep existing select policy for viewing active certifications