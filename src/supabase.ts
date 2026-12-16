import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL ?? 'https://lkkbjbqqvcrkxpbbpoal.supabase.co';
const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'sb_publishable_w9fF_TIucQboYlbviEgVXA_T2hCDQlH';

export const supabase = createClient(url, key);
