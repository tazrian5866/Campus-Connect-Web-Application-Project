-- Add soft delete columns to profiles and courses tables
-- Run this in your Supabase SQL Editor

-- Add deleted columns to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS deleted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- Add deleted columns to courses table  
ALTER TABLE courses 
ADD COLUMN IF NOT EXISTS deleted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_deleted ON profiles(deleted) WHERE deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_courses_deleted ON courses(deleted) WHERE deleted = FALSE;

-- Update existing records to ensure they're not marked as deleted
UPDATE profiles SET deleted = FALSE WHERE deleted IS NULL;
UPDATE courses SET deleted = FALSE WHERE deleted IS NULL;
