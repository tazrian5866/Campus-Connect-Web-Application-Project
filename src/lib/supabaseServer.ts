import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

/**
 * Next 15 note:
 * - cookies() may be typed as Promise<ReadonlyRequestCookies>
 * - In RSC, cookies are read-only; set/remove may no-op
 */
export async function supabaseServer() {
  // Works whether cookies() is sync or async
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          try {
            return cookieStore.get(name)?.value;
          } catch {
            return undefined;
          }
        },
        set(name: string, value: string, options: CookieOptions) {
          // In Server Components cookies are read-only; ignore if not writable
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            /* no-op */
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            /* no-op */
          }
        },
      },
    }
  );
}
