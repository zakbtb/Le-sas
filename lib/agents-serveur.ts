// Socle des agents, côté serveur seulement : droit de travailler, plafond de dépense, journal.
// Les clés restent dans les variables d'environnement. Ce fichier n'est jamais envoyé au navigateur.
import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type Agent = 'jarvis' | 'matin' | 'appels' | 'stock' | 'vente' | 'patron'
export type Espace = 'gcs' | 'marche' | 'martin'
export const PLAFOND_ABSOLU = 60

// Prix officiels par million de jetons, en dollars. 1 dollar est compté comme 1 euro.
export const MODELES = {
  leger: { id: 'claude-haiku-5-5', entree: 0.1, sortie: 0.5 },
  fort: { id: 'claude-sonnet-5-5', entree: 2, sortie: 10 },
} as const
export type Modele = (typeof MODELES)[keyof typeof MODELES]
export const cout = (m: Modele, entree: number, sortie: number) => (entree * m.entree + sortie * m.sortie) / 1e6

export class CleManquante extends Error {}
const env = (n: string) => { const v = process.env[n]; if (!v) throw new CleManquante(n); return v }

let _admin: SupabaseClient | null = null
export function admin() {
  if (!_admin) _admin = createClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } })
  return _admin
}
export const cleIA = () => env('ANTHROPIC_API_KEY')

// Qui appelle ? On vérifie son jeton, puis on lit la base AVEC ses droits à lui.
export async function quiAppelle(req: Request) {
  const jeton = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  if (!jeton) return null
  const { data, error } = await admin().auth.getUser(jeton)
  if (error || !data.user) return null
  const lui = createClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('NEXT_PUBLIC_SUPABASE_KEY'), { global: { headers: { Authorization: 'Bearer ' + jeton } }, auth: { persistSession: false, autoRefreshToken: false } })
  return { id: data.user.id, lui }
}

export const jourParis = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' })

type Demande = { agent: Agent; espace: Espace | null; profilId: string | null; action: string; coutMax: number; modele: Modele }
type Reponse = { ok: true; id: string } | { ok: false; raison: string }

// Avant tout appel à l'IA : interrupteurs, plafond, nombre de questions. On réserve le coût maximum.
export async function autoriser(d: Demande): Promise<Reponse> {
  const a = admin(), jour = jourParis()
  const refus = async (raison: string): Promise<Reponse> => {
    await a.from('agents_journal').insert({ agent: d.agent, espace: d.espace, profil_id: d.profilId, action: d.action, detail: raison, statut: 'refusé' })
    return { ok: false, raison }
  }
  const { data: g } = await a.from('agents_general').select('*').eq('id', 1).single()
  if (!g) return { ok: false, raison: 'Les réglages des agents sont introuvables.' }
  if (g.tout_coupe) return refus('Tous les agents sont coupés par le patron.')
  if (d.espace) {
    const { data: r } = await a.from('agents_reglages').select('actif').eq('agent', d.agent).eq('espace', d.espace).maybeSingle()
    if (!r?.actif) return refus('Cet agent est éteint pour ce magasin.')
  } else {
    const { data: r } = await a.from('agents_reglages').select('espace').eq('agent', d.agent).eq('actif', true)
    if (!r?.length) return refus('Cet agent est éteint.')
  }
  const plafond = Math.min(PLAFOND_ABSOLU, g.exception_jour === jour && g.plafond_exception != null ? Number(g.plafond_exception) : Number(g.plafond_jour))
  const { data: lignes } = await a.from('agents_journal').select('cout, profil_id, agent, statut').eq('jour', jour)
  const depense = (lignes || []).reduce((s, l) => s + Number(l.cout), 0)
  if (depense + d.coutMax > plafond) return refus('Le plafond de dépense du jour est atteint. Les agents reprennent demain.')
  if (d.agent === 'jarvis' && d.profilId) {
    const n = (lignes || []).filter((l) => l.agent === 'jarvis' && l.profil_id === d.profilId && l.statut !== 'refusé').length
    if (n >= g.questions_par_jour) return refus('Tu as posé toutes tes questions du jour (' + g.questions_par_jour + '). Reviens demain.')
  }
  const { data: l, error } = await a.from('agents_journal').insert({ agent: d.agent, espace: d.espace, profil_id: d.profilId, action: d.action, statut: 'en cours', modele: d.modele.id, cout: d.coutMax }).select('id').single()
  if (error || !l) return { ok: false, raison: 'Le journal des agents ne répond pas.' }
  return { ok: true, id: l.id }
}

// Après l'appel : on remplace la réserve par la vraie dépense.
export async function solder(id: string, m: Modele, entree: number, sortie: number, statut: 'ok' | 'erreur', detail?: string) {
  await admin().from('agents_journal').update({ statut, jetons_entree: entree, jetons_sortie: sortie, cout: cout(m, entree, sortie), detail: detail?.slice(0, 500) ?? null }).eq('id', id)
}
