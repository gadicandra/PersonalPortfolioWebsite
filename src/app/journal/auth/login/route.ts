import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase";

// GET route (plain <a>, never <Link> — prefetch would kick off OAuth).
// Server-side PKCE: the code verifier lands in a cookie on this response.
export async function GET(request: NextRequest) {
  const { origin } = request.nextUrl;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/journal/auth/callback`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) return NextResponse.redirect(`${origin}/journal/login?error=failed`);
  return NextResponse.redirect(data.url);
}
