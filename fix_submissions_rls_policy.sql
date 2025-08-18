-- Fix RLS policy for submissions table to allow students to submit assignments
-- Run this in your Supabase SQL Editor

-- Drop existing policies for submissions
DROP POLICY IF EXISTS "Users can view submissions" ON submissions;
DROP POLICY IF EXISTS "Students can submit assignments" ON submissions;
DROP POLICY IF EXISTS "Students can manage their submissions" ON submissions;
DROP POLICY IF EXISTS "Users can manage their own submissions" ON submissions;

-- Create new comprehensive policies for submissions

-- Allow students to insert their own submissions
CREATE POLICY "Students can insert their submissions" ON submissions 
FOR INSERT WITH CHECK (auth.uid() = student_id);

-- Allow students to update their own submissions
CREATE POLICY "Students can update their submissions" ON submissions 
FOR UPDATE USING (auth.uid() = student_id);

-- Allow students to view their own submissions
CREATE POLICY "Students can view their submissions" ON submissions 
FOR SELECT USING (auth.uid() = student_id);

-- Allow teachers to view submissions for their courses
CREATE POLICY "Teachers can view course submissions" ON submissions 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM assignments 
    JOIN courses ON assignments.course_id = courses.id 
    WHERE assignments.id = submissions.assignment_id 
    AND courses.teacher_id = auth.uid()
  )
);

-- Allow admins to view all submissions
CREATE POLICY "Admins can view all submissions" ON submissions 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- Allow teachers and admins to delete submissions if needed
CREATE POLICY "Teachers and admins can delete submissions" ON submissions 
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM assignments 
    JOIN courses ON assignments.course_id = courses.id 
    WHERE assignments.id = submissions.assignment_id 
    AND courses.teacher_id = auth.uid()
  )
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);
