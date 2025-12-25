import { createClient } from '@supabase/supabase-js';

// Project URL (из настроек Supabase)
const supabaseUrl = 'https://vtrefsalbwrgfcaekkri.supabase.co';

// anon / public key
const supabaseKey = 'sb_publishable_ejJqAib_0guAbNzHTZebug_JKr0Ign1';

export const supabase = createClient(supabaseUrl, supabaseKey);