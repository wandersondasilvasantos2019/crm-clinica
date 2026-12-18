-- Volta o limite para 2000 (falha se algum cliente ja tiver mais de 2000 caracteres salvos).
alter table public.config_cliente drop constraint if exists config_cliente_instrucoes_agente_check;
alter table public.config_cliente add constraint config_cliente_instrucoes_agente_check
  check (instrucoes_agente is null or char_length(instrucoes_agente) <= 2000);
