-- Fix storage bucket configuration and policies
-- This script ensures the uploads bucket is properly configured for public access

-- Ensure the uploads bucket exists and is public
INSERT INTO storage.buckets (id, name, public) 
VALUES ('uploads', 'uploads', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view uploaded files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own files" ON storage.objects;

-- Recreate storage policies for uploads bucket
CREATE POLICY "Authenticated users can upload files" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'uploads' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone can view uploaded files" ON storage.objects 
FOR SELECT USING (bucket_id = 'uploads');

CREATE POLICY "Users can update their own files" ON storage.objects 
FOR UPDATE USING (bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own files" ON storage.objects 
FOR DELETE USING (bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Additional policy to allow users to update their avatars
CREATE POLICY "Users can update their avatars" ON storage.objects 
FOR UPDATE USING (bucket_id = 'uploads' AND name LIKE 'avatars/' || auth.uid()::text || '/%');

CREATE POLICY "Users can delete their avatars" ON storage.objects 
FOR DELETE USING (bucket_id = 'uploads' AND name LIKE 'avatars/' || auth.uid()::text || '/%');
