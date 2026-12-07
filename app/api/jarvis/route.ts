import { NextResponse } from 'next/server'
import { admin, autoriser, solder, quiAppelle, CleManquante, jourParis, type Espace } from '@/lib/agents-serveur'
import { demander, MODELE_JARVIS, COUT_MAX_QUESTION } from '@/lib/jarvis'

export const runtime = 'nodejs'
export const maxDuration = 60
export const dynamic = 'force-dynamic'

const TOUS: Espace[] = ['gcs', 'marche', 'martin']
const non = (message: string, code: number) => NextResponse.json({ message }, { status: code })

export async function POST(req: Request) {
  let ligne: string | null = null
  try {
    const qui = await quiAppelle(req)
    if (!qui) return non('Reconnecte-toi au sas.', 401)
    const corps = await req.json().catch(() => null)
    const question = String(corps?.question || '').trim().slice(0, 1000)
    if (!question) return non('Écris ta question.', 400)
    const demande: Espace | null = TOUS.includes(corps?.espace) ? corps.espace : null
    const avant = Array.isArray(corps?.avant) ? corps.avant.filter((m: any) => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.texte === 'string').slice(-6) : []

    const { data: profil } = await qui.lui.from('profils').select('nom, actif').eq('id', qui.id).maybeSingle()
    if (!profil?.actif) return non('Ton compte est désactivé.', 403)

    // Jarvis ne lit que les magasins où le patron l'a allumé.
    const { data: regl } = await admin().from('agents_reglages').select('espace').eq('agent', 'jarvis').eq('actif', true)
    const allumes = (regl || []).map((r) => r.espace as Espace)
    const espaces = demande ? allumes.filter((e) => e === demande) : allumes

    const feu = await autoriser({ agent: 'jarvis', espace: demande, profilId: qui.id, action: 'Question', coutMax: COUT_MAX_QUESTION, modele: MODELE_JARVIS })
    if (!feu.ok) return non(feu.raison, 429)
    ligne = feu.id
    if (!espaces.length) { await solder(ligne, MODELE_JARVIS, 0, 0, 'erreur', 'Aucun magasin allumé'); return non('Jarvis est éteint pour ce magasin.', 429) }

    const r = await demander({ lui: qui.lui, moi: qui.id, prenom: String(profil.nom || '').split(' ')[0] || 'toi', espaces, question, avant })
    await solder(ligne, MODELE_JARVIS, r.entree, r.sortie, r.statut, r.sources.map((s) => s.page + ' ' + s.magasin).join(', ') || 'aucune lecture')

    const { data: g } = await admin().from('agents_general').select('questions_par_jour').eq('id', 1).single()
    const { count } = await admin().from('agents_journal').select('id', { count: 'exact', head: true }).eq('jour', jourParis()).eq('agent', 'jarvis').eq('profil_id', qui.id).neq('statut', 'refusé')
    return NextResponse.json({ texte: r.texte, sources: r.sources, taches: r.taches, lu_le: jourParis(), reste: Math.max(0, (g?.questions_par_jour ?? 0) - (count ?? 0)) })
  } catch (e) {
    if (ligne) await solder(ligne, MODELE_JARVIS, 0, 0, 'erreur', e instanceof Error ? e.message : 'erreur').catch(() => {})
    if (e instanceof CleManquante) return non('Jarvis n\'est pas encore branché : une clé manque côté serveur. Préviens le patron.', 503)
    return non('Jarvis n\'a pas pu répondre. Réessaie dans un instant.', 500)
  }
}
