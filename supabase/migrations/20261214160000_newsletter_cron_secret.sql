-- Secret used by pg_cron to authenticate the weekly newsletter function. Service role only.
create table if not exists public.newsletter_cron_secret (secret text primary key);
alter table public.newsletter_cron_secret enable row level security;
revoke all on public.newsletter_cron_secret from anon, authenticated;
insert into public.newsletter_cron_secret (secret)
select encode(gen_random_bytes(24),'hex') where not exists (select 1 from public.newsletter_cron_secret);
