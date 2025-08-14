-- Fix incorrect index target (ensure it’s on consultation_messages)
-- Safe to run multiple times

CREATE INDEX IF NOT EXISTS idx_messages_sender ON public.consultation_messages(sender_id);
