-- Desfaz 0007: recria a vertical de pedidos com a estrutura e os dados de 09/12/2026.

begin;

alter table public.pagamentos drop constraint if exists pagamentos_tipo_negocio_chk;
alter table public.pagamentos add constraint pagamentos_tipo_negocio_chk
  check (tipo_negocio is null or tipo_negocio = any (array['agendamento','pedidos']));
alter table public.config_cliente drop constraint if exists config_cliente_tipo_negocio_valido;
alter table public.config_cliente add constraint config_cliente_tipo_negocio_valido
  check (tipo_negocio = any (array['agendamento','pedidos']));

alter table public.config_cliente
  add column if not exists taxa_entrega_por_km numeric,
  add column if not exists formas_pagamento text,
  add column if not exists alerta_som text default 'alarme',
  add column if not exists alerta_volume numeric default 0.9,
  add column if not exists alerta_intervalo_s integer default 0,
  add column if not exists entrega_modo text not null default 'por_km',
  add column if not exists taxa_entrega_fixa numeric,
  add column if not exists entrega_max_km numeric;
alter table public.config_cliente add constraint config_cliente_alerta_som_check
  check (alerta_som = any (array['alarme','campainha','bipe','suave']));
alter table public.config_cliente add constraint config_cliente_alerta_volume_check
  check (alerta_volume >= 0.1 and alerta_volume <= 1);
alter table public.config_cliente add constraint config_cliente_alerta_intervalo_s_check
  check (alerta_intervalo_s = any (array[0, 5, 10]));
alter table public.config_cliente add constraint config_cliente_taxa_por_km_check
  check (taxa_entrega_por_km is null or taxa_entrega_por_km >= 0);
alter table public.config_cliente add constraint config_cliente_entrega_modo_check
  check (entrega_modo in ('por_km','fixa'));
alter table public.config_cliente add constraint config_cliente_entrega_valores_check check (
  (taxa_entrega_fixa is null or taxa_entrega_fixa >= 0) and (entrega_max_km is null or entrega_max_km > 0));

insert into public.config_cliente (instance_id, nome_empresa, horario_funcionamento, tom_voz, cor_primaria, slug,
  restringe_manha_primeira_consulta, hora_minima_primeira_consulta, tipo_negocio)
values ('demo2', 'wsantos - Demo 2 (Pedidos)', 'Segunda a sábado, 11h às 22h', 'amigável e profissional', '#10b981', 'demo2',
  false, '13:00', 'pedidos');

create table public.itens_cardapio (
  id uuid primary key default gen_random_uuid(),
  instance_id text not null references public.config_cliente(instance_id) on delete cascade,
  nome text not null,
  descricao text,
  preco numeric(10,2) not null check (preco >= 0),
  categoria text,
  ativo boolean not null default true,
  criado_em timestamp not null default now(),
  dias_semana text
);

create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  instance_id text not null references public.config_cliente(instance_id) on delete cascade,
  telefone text not null,
  nome_cliente text,
  status text not null default 'novo' check (status = any (array['novo','confirmado','preparando','entregue','cancelado'])),
  tipo_entrega text check (tipo_entrega = any (array['retirada','entrega'])),
  endereco_entrega text,
  observacoes text,
  total numeric(10,2) not null default 0 check (total >= 0),
  criado_via text not null default 'ia_whatsapp',
  criado_em timestamp not null default now(),
  atualizado_em timestamp not null default now(),
  lembretes_enviados integer not null default 0,
  aceito_em timestamptz
);

create table public.itens_pedido (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos(id) on delete cascade,
  item_cardapio_id uuid references public.itens_cardapio(id) on delete set null,
  nome_item text not null,
  quantidade integer not null default 1 check (quantidade > 0),
  preco_unitario numeric(10,2) not null check (preco_unitario >= 0),
  criado_em timestamp not null default now()
);

create or replace function public.pedidos_set_timestamps() returns trigger
language plpgsql set search_path to 'public' as $$
begin
  new.atualizado_em := now();
  if new.status is distinct from old.status and old.status = 'novo' and new.status = 'confirmado' then
    new.aceito_em := now();
  elsif new.aceito_em is distinct from old.aceito_em and new.status = old.status then
    new.aceito_em := old.aceito_em;
  end if;
  return new;
end $$;
create trigger trg_pedidos_set_timestamps before update on public.pedidos
  for each row execute function public.pedidos_set_timestamps();

alter table public.itens_cardapio enable row level security;
alter table public.pedidos enable row level security;
alter table public.itens_pedido enable row level security;
create policy acesso_por_instance_id on public.itens_cardapio for all to authenticated
  using (is_admin() or instance_id = my_instance_id()) with check (is_admin() or instance_id = my_instance_id());
create policy acesso_por_instance_id on public.pedidos for all to authenticated
  using (is_admin() or instance_id = my_instance_id()) with check (is_admin() or instance_id = my_instance_id());
create policy acesso_por_instance_id on public.itens_pedido for all to authenticated
  using (exists (select 1 from public.pedidos p where p.id = itens_pedido.pedido_id and (is_admin() or p.instance_id = my_instance_id())))
  with check (exists (select 1 from public.pedidos p where p.id = itens_pedido.pedido_id and (is_admin() or p.instance_id = my_instance_id())));
grant select, insert, update, delete on public.itens_cardapio, public.pedidos, public.itens_pedido to authenticated;
alter publication supabase_realtime add table public.pedidos;

insert into public.itens_cardapio (id, instance_id, nome, descricao, preco, categoria, ativo, criado_em) values
 ('bec1b51c-7efb-41a8-9029-92f4e2cdd893','demo2','Marmita Tradicional','Arroz, feijão, bife acebolado e salada',24.90,'Marmitas',true,'2026-12-09 00:36:43'),
 ('e0b795a1-fd73-4c81-a588-cde59c1927b6','demo2','Marmita Fit','Arroz integral, frango grelhado e legumes',27.90,'Marmitas',true,'2026-12-09 00:36:43'),
 ('ca8162bb-e4a7-4774-a596-cf9af3a55fd7','demo2','Porção de Batata Frita','Porção para 2 pessoas',22.00,'Porções',true,'2026-12-09 00:36:43'),
 ('046a2447-fb7d-4ea9-b27a-fc52c7901ff5','demo2','Refrigerante Lata','350 ml',6.00,'Bebidas',true,'2026-12-09 00:36:43'),
 ('33d21722-0681-4de6-bb28-4998e69a465f','demo2','Suco Natural','Laranja ou maracujá, 400 ml',9.00,'Bebidas',true,'2026-12-09 00:36:43');

commit;
