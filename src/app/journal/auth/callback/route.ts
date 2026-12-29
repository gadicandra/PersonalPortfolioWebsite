import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase";
import { isOwner } from "@/lib/journal";

export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (isOwner(data.user?.email)) return NextResponse.redirect(`${origin}/journal`);
      await supabase.auth.signOut(); // someone else's Google account: drop the session
      return NextResponse.redirect(`${origin}/journal/login?error=denied`);
    }
  }
  return NextResponse.redirect(`${origin}/journal/login?error=failed`);
}
