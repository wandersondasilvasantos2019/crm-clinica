-- Aumenta o limite de instrucoes_agente de 2000 para 3000 caracteres (ja aplicada em producao).
alter table public.config_cliente drop constraint if exists config_cliente_instrucoes_agente_check;
alter table public.config_cliente add constraint config_cliente_instrucoes_agente_check
  check (instrucoes_agente is null or char_length(instrucoes_agente) <= 3000);
