-- Alternative fix: Temporarily disable RLS for submissions table
-- Use this ONLY if the main fix doesn't work
-- Run this in your Supabase SQL Editor

-- Option 1: Disable RLS entirely for submissions (TEMPORARY FIX)
-- ALTER TABLE submissions DISABLE ROW LEVEL SECURITY;

-- Option 2: Create a very permissive policy (BETTER APPROACH)
-- Drop all existing policies first
DROP POLICY IF EXISTS "Users can view submissions" ON submissions;
DROP POLICY IF EXISTS "Students can submit assignments" ON submissions;
DROP POLICY IF EXISTS "Students can manage their submissions" ON submissions;
DROP POLICY IF EXISTS "Users can manage their own submissions" ON submissions;
DROP POLICY IF EXISTS "Students can insert their submissions" ON submissions;
DROP POLICY IF EXISTS "Students can update their submissions" ON submissions;
DROP POLICY IF EXISTS "Students can view their submissions" ON submissions;
DROP POLICY IF EXISTS "Teachers can view course submissions" ON submissions;
DROP POLICY IF EXISTS "Admins can view all submissions" ON submissions;
DROP POLICY IF EXISTS "Teachers and admins can delete submissions" ON submissions;

-- Create one simple policy that allows authenticated users to manage submissions
CREATE POLICY "Authenticated users can manage submissions" ON submissions 
FOR ALL USING (auth.role() = 'authenticated');

-- This allows any authenticated user to insert, update, select, and delete submissions
-- More permissive but will definitely work
