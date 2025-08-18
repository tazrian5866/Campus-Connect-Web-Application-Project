-- Add file attachment support to assignments and posts tables

-- Add attachment_url column to assignments table
-- This allows teachers/admins to attach files when creating assignments
ALTER TABLE assignments 
ADD COLUMN attachment_url TEXT;

-- Add image_url column to posts table  
-- This allows users to attach images to feed posts
ALTER TABLE posts 
ADD COLUMN image_url TEXT;

-- Add attachment_url column to posts table
-- This allows users to attach files to feed posts
ALTER TABLE posts 
ADD COLUMN attachment_url TEXT;

-- Update RLS policies to allow file operations
-- Note: These policies should be reviewed and adjusted based on your security requirements

-- Allow authenticated users to upload to the uploads bucket
-- (This should be configured in Supabase dashboard under Storage > Policies)

-- Example policies for uploads bucket:
-- 1. Allow authenticated users to upload files:
--    CREATE POLICY "Allow authenticated uploads" ON storage.objects 
--    FOR INSERT WITH CHECK (auth.role() = 'authenticated');
--
-- 2. Allow users to read public files:
--    CREATE POLICY "Allow public downloads" ON storage.objects 
--    FOR SELECT USING (bucket_id = 'uploads');
--
-- 3. Allow users to update their own files:
--    CREATE POLICY "Allow users to update own files" ON storage.objects 
--    FOR UPDATE USING (auth.uid()::text = (storage.foldername(name))[1]);
--
-- 4. Allow users to delete their own files:
--    CREATE POLICY "Allow users to delete own files" ON storage.objects 
--    FOR DELETE USING (auth.uid()::text = (storage.foldername(name))[1]);

-- Note: Execute these SQL commands in your Supabase SQL editor
-- The storage policies need to be created in the Supabase dashboard
