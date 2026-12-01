-- Study Hub cloud schema level 2: planning and the live timer.
-- Not applied automatically. Run once against the production branch
-- (Neon console › SQL editor). Until it runs, the app keeps syncing with
-- level 1 and holds sessions, the new homework/exam fields and the live
-- timer on the device only (see src/lib/services/cloudSync.js).
-- Every statement is idempotent; running it twice is harmless.

-- Homework: "Wichtig", time estimate, subtasks.
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS important boolean NOT NULL DEFAULT false;
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS estimate_minutes integer;
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS subtasks jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Exams: optional start time and length. Text like lessons.start_time ("08:15").
ALTER TABLE public.exams ADD COLUMN IF NOT EXISTS start_time text;
ALTER TABLE public.exams ADD COLUMN IF NOT EXISTS duration_minutes integer;

-- Planning window and free days.
ALTER TABLE public.user_settings ADD COLUMN IF NOT EXISTS day_starts_at text NOT NULL DEFAULT '08:00';
ALTER TABLE public.user_settings ADD COLUMN IF NOT EXISTS day_ends_at text NOT NULL DEFAULT '20:00';
ALTER TABLE public.user_settings ADD COLUMN IF NOT EXISTS free_days jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Planned study sessions. References stay plain text without foreign keys:
-- a session outlives a deleted homework and keeps its title.
CREATE TABLE IF NOT EXISTS public.study_sessions (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  id text NOT NULL,
  title text NOT NULL DEFAULT '',
  homework_id text,
  exam_id text,
  module_id text,
  date date,
  start_time text,
  minutes integer NOT NULL DEFAULT 45,
  status text NOT NULL DEFAULT 'planned',
  focused_minutes integer NOT NULL DEFAULT 0,
  external jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at bigint NOT NULL DEFAULT 0,
  updated_at bigint NOT NULL DEFAULT 0,
  deleted_at bigint,
  PRIMARY KEY (user_id, id),
  CONSTRAINT study_sessions_status_check CHECK (status IN ('planned', 'done', 'skipped'))
);
CREATE INDEX IF NOT EXISTS study_sessions_user_date_idx ON public.study_sessions (user_id, date);

-- One live timer per user, shared by the app and the desktop widget.
-- `state` is the engine's timestamp-based state; `revision` only grows.
CREATE TABLE IF NOT EXISTS public.focus_timer (
  user_id uuid PRIMARY KEY DEFAULT auth.uid(),
  state jsonb,
  revision bigint NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'app',
  updated_at bigint NOT NULL DEFAULT 0
);

ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_timer ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS studyhub_own_rows ON public.study_sessions;
DROP POLICY IF EXISTS studyhub_own_rows ON public.focus_timer;
CREATE POLICY studyhub_own_rows ON public.study_sessions FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY studyhub_own_rows ON public.focus_timer FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_sessions, public.focus_timer TO authenticated;
