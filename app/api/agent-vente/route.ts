import { NextResponse } from 'next/server'
import { admin, autoriser, solder, quiAppelle, CleManquante, jourParis } from '@/lib/agents-serveur'
import { chiffres, conseiller, MODELE_VENTE, COUT_MAX_CONSEIL, CONSEILS_PAR_JOUR } from '@/lib/agent-vente'

export const runtime = 'nodejs'
export const maxDuration = 60
export const dynamic = 'force-dynamic'

const non = (message: string, code: number) => NextResponse.json({ message }, { status: code })

export async function POST(req: Request) {
  let ligne: string | null = null
  try {
    const qui = await quiAppelle(req)
    if (!qui) return non('Reconnecte-toi au sas.', 401)
    const { data: profil } = await qui.lui.from('profils').select('actif').eq('id', qui.id).maybeSingle()
    if (!profil?.actif) return non('Ton compte est désactivé.', 403)
    // Le conseil est pour le vendeur lui-même : il lui faut la page Vendeur.
    const { data: droit } = await qui.lui.from('droits').select('niveau').eq('profil_id', qui.id).eq('page_id', 'gcs-vendeur').maybeSingle()
    if (!droit || droit.niveau < 1) return non('L\'Agent Vente est réservé aux vendeurs de GCS.', 403)

    const { count } = await admin().from('agents_journal').select('id', { count: 'exact', head: true }).eq('jour', jourParis()).eq('agent', 'vente').eq('profil_id', qui.id).eq('statut', 'ok')
    if ((count ?? 0) >= CONSEILS_PAR_JOUR) return non('Tu as déjà eu ' + CONSEILS_PAR_JOUR + ' conseils aujourd\'hui. Reviens demain.', 429)

    const c = await chiffres(qui.lui, qui.id)
    if (!c.nbVentes) return NextResponse.json({ texte: 'Je n\'ai aucune vente à ton nom sur les 4 dernières semaines. Note tes ventes ici, et je te donnerai un conseil.', vide: true })

    const feu = await autoriser({ agent: 'vente', espace: 'gcs', profilId: qui.id, action: 'Conseil de vente', coutMax: COUT_MAX_CONSEIL, modele: MODELE_VENTE })
    if (!feu.ok) return non(feu.raison, 429)
    ligne = feu.id
    const r = await conseiller(c)
    if (!r.texte || r.inconnus.length) {
      await solder(ligne, MODELE_VENTE, r.entree, r.sortie, 'erreur', r.texte ? 'Conseil jeté : chiffre non vérifié (' + r.inconnus.join(', ') + ')' : 'Conseil jeté : réponse vide ou coupée')
      return non('Je n\'ai pas réussi à préparer un conseil sûr. Réessaie.', 502)
    }
    await solder(ligne, MODELE_VENTE, r.entree, r.sortie, 'ok', r.texte)
    return NextResponse.json({ texte: r.texte, lu_le: jourParis(), ventes: c.nbVentes, reste: Math.max(0, CONSEILS_PAR_JOUR - (count ?? 0) - 1) })
  } catch (e) {
    if (ligne) await solder(ligne, MODELE_VENTE, 0, 0, 'erreur', e instanceof Error ? e.message : 'erreur').catch(() => {})
    if (e instanceof CleManquante) return non('L\'Agent Vente n\'est pas encore branché : une clé manque côté serveur. Préviens le patron.', 503)
    return non('L\'Agent Vente n\'a pas pu répondre. Réessaie dans un instant.', 500)
  }
}
