"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const sb = supabaseBrowser();
  const router = useRouter();
  const [mode, setMode] = useState<"signin"|"signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (mode === "signup") {
        const { error } = await sb.auth.signUp({
          email, password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.push("/dashboard");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "An error occurred");
    }
  }

  return (
    <div className="max-w-md mx-auto card p-6">
      <h2 className="text-2xl font-semibold text-brand-primary mb-4">
        {mode === "signin" ? "Sign in" : "Create an account"}
      </h2>
      <form onSubmit={handleSubmit} className="grid gap-3">
        {mode === "signup" && (
          <input
            className="border rounded-xl px-3 py-2"
            placeholder="Full name"
            value={fullName}
            onChange={(e)=>setFullName(e.target.value)}
            required
          />
        )}
        <input
          className="border rounded-xl px-3 py-2"
          type="email" placeholder="Email"
          value={email} onChange={(e)=>setEmail(e.target.value)} required
        />
        <input
          className="border rounded-xl px-3 py-2"
          type="password" placeholder="Password"
          value={password} onChange={(e)=>setPassword(e.target.value)} required
        />
        <button className="btn btn-primary" type="submit">
          {mode === "signin" ? "Sign in" : "Sign up"}
        </button>
      </form>
      <p className="text-sm text-gray-600 mt-3">
        {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
        <button className="link" onClick={()=>setMode(mode==="signin"?"signup":"signin")}>
          {mode === "signin" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
