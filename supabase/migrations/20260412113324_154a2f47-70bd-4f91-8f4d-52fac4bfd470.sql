
ALTER TABLE public.gym_settings ADD COLUMN logo_url text DEFAULT '';

INSERT INTO storage.buckets (id, name, public) VALUES ('gym-assets', 'gym-assets', true);

CREATE POLICY "Anyone can view gym assets" ON storage.objects FOR SELECT USING (bucket_id = 'gym-assets');
CREATE POLICY "Admins can upload gym assets" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'gym-assets' AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update gym assets" ON storage.objects FOR UPDATE USING (bucket_id = 'gym-assets' AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete gym assets" ON storage.objects FOR DELETE USING (bucket_id = 'gym-assets' AND has_role(auth.uid(), 'admin'::app_role));
