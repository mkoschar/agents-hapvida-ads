import { createClient, SupabaseClient } from '@supabase/supabase-js'

let _client: SupabaseClient | null = null

function client(): SupabaseClient {
  if (!_client) {
    _client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  }
  return _client
}

// Proxy so createClient is only called at runtime (inside useEffect), not at module evaluation time
export const supabase = new Proxy({} as SupabaseClient, {
  get: (_, prop) => client()[prop as keyof SupabaseClient],
})
