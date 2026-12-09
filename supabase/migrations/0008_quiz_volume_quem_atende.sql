-- Novas perguntas do quiz de agendamento (já aplicada em 09/12/2026).
alter table public.pagamentos
  add column if not exists volume_semanal text,
  add column if not exists quem_atende text;
