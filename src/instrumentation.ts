export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { getSupabaseEnv } = await import("@/lib/supabase");

  try {
    const { url, publishableKey } = getSupabaseEnv();
    const response = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: publishableKey },
    });

    if (!response.ok) {
      console.error(`[supabase] 接続失敗: HTTP ${response.status} (${url})`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[supabase] 接続失敗: ${message}`);
  }
}
