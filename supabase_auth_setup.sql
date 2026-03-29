-- =======================================================
-- CONFIGURAÇÕES DE INTEGRAÇÃO DE USUÁRIOS (PROFILES)
-- =======================================================

-- 1. Cria a tabela de Perfis Públicos (profiles) vinculada aos usuários do Auth
create table if not exists public.profiles (
  id uuid references auth.users not null primary key,
  email text not null,
  name text,
  is_vip boolean default false,
  is_admin boolean default false,
  plan_name text,
  plan_expires_at timestamp with time zone,
  total_spent numeric default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Habilita Políticas de Segurança (Row Level Security - RLS)
alter table public.profiles enable row level security;

-- Permite leitura de perfis para o dono da conta que está logado
create policy "Usuários podem ver seu próprio perfil" on public.profiles
  for select using ( auth.uid() = id );

-- Permite que Administradores (is_admin = true) vejam a lista de TODOS os membros
create policy "Admins podem ver todos os usuários" on public.profiles
  for select using (
    exists (
      select 1 from public.profiles where id = auth.uid() and is_admin = true
    )
  );

-- Permite que Administradores atualizem e alterem outros perfis (dar vip, admin, etc.)
create policy "Admins podem atualizar outros perfis" on public.profiles
  for update using (
    exists (
      select 1 from public.profiles where id = auth.uid() and is_admin = true
    )
  );

-- =======================================================
-- TRIGGER: SINCRONIZAÇÃO AUTOMÁTICA COM O AUTH
-- =======================================================

-- Cria uma função que será chamada sempre que uma nova conta for criada via Cadastro/Login Auth do app
create or replace function public.handle_new_user()
returns trigger as $$
declare
  is_first_admin boolean;
begin
  -- Se você quiser, o script seta o seu email pessoal como admin absoluto (já garantido):
  if new.email = 'muriloporte@icloud.com' then
    is_first_admin := true;
  else
    is_first_admin := false;
  end if;

  insert into public.profiles (id, email, name, is_admin, is_vip, plan_name)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'name', -- Puxa o nome passado no signUp ({ data: { name } })
    is_first_admin,
    is_first_admin,
    case when is_first_admin then 'Vitalício' else null end
  );
  return new;
end;
$$ language plpgsql security definer;

-- Cria o gatilho (Trigger) que escuta no Supabase Auth nativo para rodar a função acima
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
