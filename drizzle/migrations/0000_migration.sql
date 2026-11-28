
create type public.app_role as enum ('admin','user');
create type public.application_status as enum ('pending','accepted','rejected');
create type public.team_category as enum ('executive_board','team_leaders','members');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  first_name text not null default '',
  last_name text not null default '',
  date_of_birth date,
  major text,
  academic_year text,
  interests text,
  bio text,
  id_front_path text,
  id_back_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (id = auth.uid() or public.has_role(auth.uid(),'admin'));

create policy "roles read own or admin" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "admin add roles" on public.user_roles for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin remove roles" on public.user_roles for delete to authenticated using (public.has_role(auth.uid(),'admin') and user_id <> auth.uid());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, first_name, last_name, date_of_birth, major, academic_year, interests, bio)
  values (new.id, new.email,
    coalesce(new.raw_user_meta_data->>'first_name',''),
    coalesce(new.raw_user_meta_data->>'last_name',''),
    nullif(new.raw_user_meta_data->>'date_of_birth','')::date,
    new.raw_user_meta_data->>'major',
    new.raw_user_meta_data->>'academic_year',
    new.raw_user_meta_data->>'interests',
    new.raw_user_meta_data->>'bio');
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.specialties (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  sort int not null default 0
);
grant select on public.specialties to anon, authenticated;
grant all on public.specialties to service_role;
alter table public.specialties enable row level security;
create policy "specialties public" on public.specialties for select to anon, authenticated using (true);
insert into public.specialties (slug,name,description,sort) values
('software','Software Development','Web, mobile and backend engineering — from idea to deployed product.',1),
('cs-network','CS / Network','Cybersecurity, networking, systems and infrastructure.',2),
('3d-marketing','3D Design / Digital Marketing','3D modeling, visualization and growth-focused digital campaigns.',3),
('drones','Drones / Aerospace','Building, programming and flying drones; aerospace projects.',4),
('media','Media / Creative Design','Photography, video, branding and visual design.',5),
('events','Events / Communication','Organizing events, partnerships and club communication.',6);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  certificate_path text not null,
  photo_path text not null,
  specialties text[] not null,
  experience text not null,
  status application_status not null default 'pending',
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint max_three check (cardinality(specialties) between 1 and 3)
);
grant select, insert, update, delete on public.applications to authenticated;
grant all on public.applications to service_role;
alter table public.applications enable row level security;
create policy "app read" on public.applications for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "app insert own pending" on public.applications for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy "app admin update" on public.applications for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "app delete" on public.applications for delete to authenticated using (public.has_role(auth.uid(),'admin') or (user_id = auth.uid() and status = 'rejected'));

create table public.application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  author_id uuid not null default auth.uid(),
  note text not null,
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.application_notes to authenticated;
grant all on public.application_notes to service_role;
alter table public.application_notes enable row level security;
create policy "notes admin" on public.application_notes for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  body text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, update on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "notif own" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notif own update" on public.notifications for update to authenticated using (user_id = auth.uid());

create or replace function public.on_application_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    new.reviewed_at := now();
    insert into public.notifications (user_id, title, body) values (new.user_id,
      'Application ' || initcap(new.status::text),
      case new.status when 'accepted' then 'Congratulations! Your membership application has been accepted. Welcome to the club.'
        when 'rejected' then 'Your membership application was not accepted this time. Thank you for your interest.'
        else 'Your application is pending review.' end);
  end if;
  return new;
end $$;
create trigger application_status_change before update on public.applications for each row execute function public.on_application_status();

create or replace function public.on_application_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, title, body) values (new.user_id, 'Application received', 'Your membership application was submitted and is pending review.');
  return new;
end $$;
create trigger application_created after insert on public.applications for each row execute function public.on_application_created();

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null default '',
  category team_category not null default 'members',
  specialty_id uuid references public.specialties(id) on delete set null,
  bio text not null default '',
  photo_url text,
  featured boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;
grant all on public.team_members to service_role;
alter table public.team_members enable row level security;
create policy "team public" on public.team_members for select to anon, authenticated using (true);
create policy "team admin" on public.team_members for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  category text not null default 'Events',
  image_url text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.gallery_images to anon, authenticated;
grant insert, update, delete on public.gallery_images to authenticated;
grant all on public.gallery_images to service_role;
alter table public.gallery_images enable row level security;
create policy "gallery public" on public.gallery_images for select to anon, authenticated using (true);
create policy "gallery admin" on public.gallery_images for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 255),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "contact insert" on public.contact_messages for insert to anon, authenticated with check (is_read = false);
create policy "contact admin" on public.contact_messages for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "contact admin upd" on public.contact_messages for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "contact admin del" on public.contact_messages for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
create policy "content public" on public.site_content for select to anon, authenticated using (true);
create policy "content admin ins" on public.site_content for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "content admin upd" on public.site_content for update to authenticated using (public.has_role(auth.uid(),'admin'));

insert into public.site_content (key, value) values
('home', '{"heroTitle":"Build. Learn. Innovate.","heroSubtitle":"CIA — the AI-HOUSE club of Tissemsilt University. A community of students turning ambitious ideas into real projects.","intro":"We bring together developers, designers, makers and communicators to learn by building. Through workshops, hackathons and real-world projects, our members grow skills that matter.","joinTitle":"Ready to build with us?","joinText":"Create your account and apply to join one of our six specialties."}'),
('about', '{"intro":"CIA is the official student club of AI-HOUSE at Tissemsilt University, dedicated to technology, creativity and innovation.","history":"Founded by a group of passionate students, the club started with small coding sessions and quickly grew into a multidisciplinary community running workshops, competitions and events across the university.","vision":"To become the leading student innovation hub in the region.","mission":"Empower students with practical skills through hands-on projects, mentorship and collaboration.","values":["Curiosity","Collaboration","Excellence","Integrity","Impact"],"goals":["Run regular technical workshops","Participate in national competitions","Build real projects for the community","Connect students with industry"]}'),
('stats', '{"items":[{"label":"Members","value":"120+"},{"label":"Workshops","value":"40+"},{"label":"Events","value":"25+"},{"label":"Specialties","value":"6"}]}'),
('achievements', '{"items":[{"year":"2026","title":"2nd place — National Programming Competition"},{"year":"2025","title":"Organized the university AI Days"},{"year":"2025","title":"First drone assembly workshop"}]}'),
('contact', '{"email":"contact@cia-club.dz","phone":"+213 000 00 00 00","location":"AI-HOUSE, Tissemsilt University, Tissemsilt, Algeria","facebook":"https://facebook.com","instagram":"https://instagram.com","linkedin":"https://linkedin.com","github":"https://github.com"}');

-- storage policies
create policy "docs own upload" on storage.objects for insert to authenticated with check (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "docs own read" on storage.objects for select to authenticated using (bucket_id = 'documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.has_role(auth.uid(),'admin')));
create policy "docs own update" on storage.objects for update to authenticated using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media public read" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "media admin write" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));
