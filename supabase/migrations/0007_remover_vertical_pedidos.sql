-- Remove a vertical de pedidos/delivery: o wsantos passa a atender só agendamento.
-- NÃO aplicar sem o "pode aplicar" do Wanderson. O _down recria tudo (estrutura + dados de 09/12/2026).

begin;

-- 1) Negócio de demonstração da vertical de pedidos (demo2) e seus itens.
--    Antes: 1 config_cliente (demo2), 5 itens_cardapio, 0 pedidos, 0 itens_pedido, 0 usuarios.
delete from public.itens_cardapio;
delete from public.config_cliente where tipo_negocio = 'pedidos';

-- 2) Tabelas da vertical (policies, trigger e entrada no realtime caem junto).
drop table if exists public.itens_pedido;
drop table if exists public.pedidos;
drop table if exists public.itens_cardapio;
drop function if exists public.pedidos_set_timestamps();

-- 3) Colunas de config_cliente só usadas por pedidos (entrega, pagamento, alerta sonoro).
alter table public.config_cliente drop constraint if exists config_cliente_entrega_valores_check;
alter table public.config_cliente drop constraint if exists config_cliente_entrega_modo_check;
alter table public.config_cliente drop constraint if exists config_cliente_taxa_entrega_por_km_check;
alter table public.config_cliente
  drop column if exists taxa_entrega_por_km,
  drop column if exists taxa_entrega_fixa,
  drop column if exists entrega_modo,
  drop column if exists entrega_max_km,
  drop column if exists formas_pagamento,
  drop column if exists alerta_som,
  drop column if exists alerta_volume,
  drop column if exists alerta_intervalo_s;

-- 4) tipo_negocio fica, mas só aceita 'agendamento' (default também).
alter table public.config_cliente drop constraint if exists config_cliente_tipo_negocio_check;
alter table public.config_cliente
  add constraint config_cliente_tipo_negocio_check check (tipo_negocio = 'agendamento');
alter table public.config_cliente alter column tipo_negocio set default 'agendamento';

alter table public.pagamentos drop constraint if exists pagamentos_tipo_negocio_check;
alter table public.pagamentos
  add constraint pagamentos_tipo_negocio_check check (tipo_negocio is null or tipo_negocio = 'agendamento');

commit;
