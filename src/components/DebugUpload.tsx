"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { uploadAvatar } from "@/lib/upload";

export default function DebugUpload() {
  const sb = supabaseBrowser();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string>("");

  async function testUpload() {
    if (!file) return;
    setBusy(true);
    setResult("");

    try {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) {
        setResult("❌ Not authenticated");
        setBusy(false);
        return;
      }

      setResult("🔍 Testing storage access...");

      // Test basic storage access
      const { data: buckets, error: bucketsError } = await sb.storage.listBuckets();
      console.log("Available buckets:", buckets, bucketsError);

      if (bucketsError) {
        setResult(`❌ Bucket access error: ${bucketsError.message}`);
        setBusy(false);
        return;
      }

      setResult("📤 Uploading file...");

      // Test upload
      const url = await uploadAvatar(sb, user.id, file);
      setUploadedUrl(url);
      setResult(`✅ Upload successful! URL: ${url}`);

      // Test if we can access the file
      const { data: publicUrl } = sb.storage.from("uploads").getPublicUrl(`avatars/${user.id}/test.jpg`);
      console.log("Public URL test:", publicUrl);

    } catch (error) {
      setResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error("Upload error:", error);
    }

    setBusy(false);
  }

  async function testStorageConfig() {
    setBusy(true);
    setResult("🔍 Testing storage configuration...");

    try {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) {
        setResult("❌ Not authenticated");
        setBusy(false);
        return;
      }

      // Test bucket access
      const { data: buckets, error: bucketsError } = await sb.storage.listBuckets();

      if (bucketsError) {
        setResult(`❌ Cannot access buckets: ${bucketsError.message}`);
        setBusy(false);
        return;
      }

      const uploadsBucket = buckets?.find(b => b.id === 'uploads');

      if (!uploadsBucket) {
        setResult("❌ 'uploads' bucket not found. Please create it in Supabase dashboard.");
        setBusy(false);
        return;
      }

      setResult(`✅ Storage config OK. Bucket: ${uploadsBucket.name}, Public: ${uploadsBucket.public}`);

    } catch (error) {
      setResult(`❌ Config test error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    setBusy(false);
  }

  return (
    <div className="p-4 border rounded-lg bg-yellow-50">
      <h3 className="font-bold mb-4 text-lg">🔧 Storage Debug Tool</h3>

      <div className="space-y-4">
        <div>
          <button
            onClick={testStorageConfig}
            disabled={busy}
            className="btn btn-secondary mb-2"
          >
            {busy ? "Testing..." : "Test Storage Config"}
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Test File Upload:</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mb-2 block"
          />
          <button
            onClick={testUpload}
            disabled={!file || busy}
            className="btn btn-primary"
          >
            {busy ? "Testing..." : "Test Upload"}
          </button>
        </div>

        {result && (
          <div className="p-3 bg-white border rounded text-sm">
            <pre className="whitespace-pre-wrap">{result}</pre>
          </div>
        )}

        {uploadedUrl && (
          <div className="p-3 bg-green-50 border border-green-200 rounded">
            <p className="text-sm font-medium mb-2">Test Image Display:</p>
            <img
              src={uploadedUrl}
              alt="Test upload"
              className="max-w-xs h-auto border rounded"
              onError={() => setResult(prev => prev + "\n❌ Image failed to load")}
              onLoad={() => setResult(prev => prev + "\n✅ Image loaded successfully")}
            />
          </div>
        )}
      </div>
    </div>
  );
}
