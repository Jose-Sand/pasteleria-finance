import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

// Server components and server actions
export const supabaseServer = createClient(supabaseUrl, supabaseKey)

// Client components
export const supabaseClient = createClient(supabaseUrl, supabaseKey)
