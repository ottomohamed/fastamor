-- German (de) as a content language for articles: /de/blog and /de/article/:slug.
-- Run this BEFORE deploying the code that reads title_de/excerpt_de/body_de
-- (the code tolerates the columns being missing, but German pages stay empty until then).
alter table public.articles add column if not exists title_de text;
alter table public.articles add column if not exists excerpt_de text;
alter table public.articles add column if not exists body_de text;
