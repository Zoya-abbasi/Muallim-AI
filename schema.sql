-- Current Muallim AI schema (reference). Already applied to your project: do NOT run it again.

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    grade TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Students can create own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Students can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE TABLE public.assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    subject TEXT NOT NULL CHECK (
        subject IN ('English', 'Mathematics', 'Computer Science')
    ),

    grade TEXT,
    topic TEXT,

    score_percentage NUMERIC(5,2) CHECK (
        score_percentage >= 0 AND score_percentage <= 100
    ),

    overall_performance TEXT,

    correct_answers JSONB DEFAULT '[]'::jsonb,
    incorrect_answers JSONB DEFAULT '[]'::jsonb,

    strong_topics TEXT[] DEFAULT '{}',
    weak_topics TEXT[] DEFAULT '{}',
    recommended_next_steps TEXT[] DEFAULT '{}',

    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own assessments"
ON public.assessments
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can create own assessments"
ON public.assessments
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE TABLE public.practice_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    subject TEXT NOT NULL CHECK (
        subject IN ('English', 'Mathematics', 'Computer Science')
    ),

    grade TEXT,
    topic TEXT,
    difficulty TEXT CHECK (
        difficulty IN ('Easy', 'Medium', 'Hard')
    ),

    question_type TEXT,
    questions JSONB DEFAULT '[]'::jsonb,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.practice_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own practice records"
ON public.practice_records
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can create own practice records"
ON public.practice_records
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE TABLE public.learning_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    subject TEXT NOT NULL CHECK (
        subject IN ('English', 'Mathematics', 'Computer Science')
    ),

    duration TEXT,
    learning_objectives JSONB DEFAULT '[]'::jsonb,
    daily_schedule JSONB DEFAULT '[]'::jsonb,
    recommended_exercises JSONB DEFAULT '[]'::jsonb,
    weekly_progress_targets JSONB DEFAULT '[]'::jsonb,
    revision_strategy TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.learning_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own learning plans"
ON public.learning_plans
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can create own learning plans"
ON public.learning_plans
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE TABLE public.quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    practice_record_id UUID
        REFERENCES public.practice_records(id) ON DELETE SET NULL,

    subject TEXT NOT NULL CHECK (
        subject IN ('English', 'Mathematics', 'Computer Science')
    ),

    topic TEXT,
    total_questions INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    incorrect_answers INTEGER DEFAULT 0,

    score_percentage NUMERIC(5,2) CHECK (
        score_percentage >= 0 AND score_percentage <= 100
    ),

    submitted_answers JSONB DEFAULT '[]'::jsonb,
    completed_at TIMESTAMPTZ DEFAULT NOW(),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own quiz attempts"
ON public.quiz_attempts
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can create own quiz attempts"
ON public.quiz_attempts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE TABLE public.tutor_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    subject TEXT NOT NULL CHECK (
        subject IN ('English', 'Mathematics', 'Computer Science')
    ),

    topic TEXT,
    messages JSONB DEFAULT '[]'::jsonb,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.tutor_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own tutor conversations"
ON public.tutor_conversations
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can create own tutor conversations"
ON public.tutor_conversations
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update own tutor conversations"
ON public.tutor_conversations
FOR UPDATE
TO authenticated
USING (auth.uid() = student_id)
WITH CHECK (auth.uid() = student_id);

CREATE TABLE public.student_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    subject TEXT NOT NULL CHECK (
        subject IN ('English', 'Mathematics', 'Computer Science')
    ),

    completed_activities INTEGER DEFAULT 0,
    average_score NUMERIC(5,2) DEFAULT 0
        CHECK (average_score >= 0 AND average_score <= 100),

    improvement_notes TEXT,
    last_activity_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (student_id, subject)
);

ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own progress"
ON public.student_progress
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can create own progress"
ON public.student_progress
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update own progress"
ON public.student_progress
FOR UPDATE
TO authenticated
USING (auth.uid() = student_id)
WITH CHECK (auth.uid() = student_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, grade)
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data ->> 'full_name',
        NEW.raw_user_meta_data ->> 'grade'
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

CREATE INDEX idx_assessments_student_id
ON public.assessments(student_id);

CREATE INDEX idx_assessments_subject
ON public.assessments(subject);

CREATE INDEX idx_practice_records_student_id
ON public.practice_records(student_id);

CREATE INDEX idx_learning_plans_student_id
ON public.learning_plans(student_id);

CREATE INDEX idx_quiz_attempts_student_id
ON public.quiz_attempts(student_id);

CREATE INDEX idx_tutor_conversations_student_id
ON public.tutor_conversations(student_id);

CREATE INDEX idx_student_progress_student_id
ON public.student_progress(student_id);
