import { createClient } from '@supabase/supabase-js'

// Adresse et clé publique de la base. La clé publique ne donne aucun droit : tout passe par la connexion et les règles de la base.
export const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_KEY!)
