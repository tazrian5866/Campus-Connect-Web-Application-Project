-- Fix teacher assignment permissions
-- This script updates the RLS policy to allow teachers to create assignments only in their own courses

-- Drop the existing policy
DROP POLICY IF EXISTS "Teachers can manage assignments" ON assignments;

-- Create the updated policy that allows teachers to manage assignments only in their own courses, admins can manage all
CREATE POLICY "Teachers can manage assignments" ON assignments FOR ALL USING (
  EXISTS (SELECT 1 FROM courses WHERE courses.id = assignments.course_id AND courses.teacher_id = auth.uid())
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);
