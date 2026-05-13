
CREATE TABLE public.check_ins (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  checked_in_at timestamp with time zone NOT NULL DEFAULT now(),
  checked_out_at timestamp with time zone,
  notes text DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own check-ins" ON public.check_ins FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Members can insert own check-ins" ON public.check_ins FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Members can update own check-ins" ON public.check_ins FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all check-ins" ON public.check_ins FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can insert check-ins" ON public.check_ins FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update check-ins" ON public.check_ins FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete check-ins" ON public.check_ins FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Trainers can view assigned member check-ins" ON public.check_ins FOR SELECT USING (
  has_role(auth.uid(), 'trainer'::app_role) AND user_id IN (
    SELECT member_id FROM trainer_assignments WHERE trainer_id = auth.uid()
  )
);

CREATE INDEX idx_check_ins_user_id ON public.check_ins (user_id);
CREATE INDEX idx_check_ins_checked_in_at ON public.check_ins (checked_in_at);
