
-- Add email_logs table
CREATE TABLE public.email_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_email text NOT NULL,
  email_type text NOT NULL,
  order_id uuid REFERENCES public.orders(id),
  status text NOT NULL DEFAULT 'sent',
  sent_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all email logs" ON public.email_logs FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Anyone can insert email logs" ON public.email_logs FOR INSERT WITH CHECK (true);

-- Add cancelled_at to orders
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS cancelled_at timestamp with time zone;

-- Add last_cart_update to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_cart_update timestamp with time zone;

-- Allow system inserts to order_status_history (for triggers)
CREATE POLICY "System can insert status history" ON public.order_status_history FOR INSERT WITH CHECK (true);

-- Drop existing restrictive insert policy
DROP POLICY IF EXISTS "Admins can insert status history" ON public.order_status_history;

-- Recreate triggers
DROP TRIGGER IF EXISTS on_order_insert_status ON public.orders;
CREATE TRIGGER on_order_insert_status AFTER INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.log_initial_order_status();

DROP TRIGGER IF EXISTS on_order_status_change ON public.orders;
CREATE TRIGGER on_order_status_change AFTER UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.log_order_status_change();

DROP TRIGGER IF EXISTS on_new_order_notify ON public.orders;
CREATE TRIGGER on_new_order_notify AFTER INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.notify_admin_new_order();

-- Allow profiles to be deleted by users
CREATE POLICY "Users can delete their own profile" ON public.profiles FOR DELETE USING (auth.uid() = user_id);

-- Allow leads to be updated
CREATE POLICY "System can update leads" ON public.leads FOR UPDATE WITH CHECK (true);
