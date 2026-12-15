-- Segurança v2 (rodar UMA vez no SQL Editor do Supabase, depois de migracao_v1.sql).
--
-- Resultado:
--   • Formulário público (sem login): só consegue ENVIAR autoavaliações. Não lê nada.
--   • Painel: só lê e edita quem fizer login E estiver na tabela `equipe`.
--
-- Antes de rodar, troque o e-mail abaixo pelo seu (e acrescente os da equipe).

create table if not exists public.equipe (
  email text primary key,
  papel text not null default 'estudante'   -- 'estudante' | 'coordenador' (para os perfis futuros)
);
alter table public.equipe add column if not exists papel text not null default 'estudante';
alter table public.equipe enable row level security;   -- ninguém lê esta tabela pela internet

insert into public.equipe (email, papel) values
  ('SEU_EMAIL@exemplo.com', 'estudante')
on conflict do nothing;

create or replace function public.eh_equipe() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.equipe where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

alter table public.diagnosticos enable row level security;

-- Remove as políticas abertas da v1
drop policy if exists "anon_insere"   on public.diagnosticos;
drop policy if exists "painel_le"     on public.diagnosticos;
drop policy if exists "painel_edita"  on public.diagnosticos;

-- Público: só insere autoavaliação (não pode criar "visita" nem ler)
create policy "publico_envia_autoavaliacao" on public.diagnosticos
  for insert to anon, authenticated
  with check (origem = 'autoavaliacao' and dados is null and length(respostas::text) < 20000);

-- Equipe logada: lê, cria e edita tudo
create policy "equipe_le"     on public.diagnosticos for select to authenticated using (public.eh_equipe());
create policy "equipe_cria"   on public.diagnosticos for insert to authenticated with check (public.eh_equipe());
create policy "equipe_edita"  on public.diagnosticos for update to authenticated using (public.eh_equipe()) with check (public.eh_equipe());

-- Ninguém apaga pela internet (apague pelo painel do Supabase se precisar).
