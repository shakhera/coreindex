import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// এই 'supabase' ভেরিয়েবলটি ব্যবহার করেই আমরা ডাটাবেস থেকে তথ্য আনব বা পাঠাব
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
