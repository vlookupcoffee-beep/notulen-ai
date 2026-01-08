-- Database Schema for Notulen App

-- Table to store recordings metadata
CREATE TABLE IF NOT EXISTS recordings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id),
    title TEXT NOT NULL,
    duration INTEGER, -- in seconds
    audio_url TEXT, -- Path in Supabase storage
    transcript TEXT,
    summary JSONB, -- Stores { key_decisions: [], action_items: [], project_progress: "" }
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE recordings ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own recordings"
ON recordings FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own recordings"
ON recordings FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Storage bucket setup (Requires manual setup in Supabase dashboard or CLI)
-- Name: 'audio-recordings'
-- Public access: False (Private)
