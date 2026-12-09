'use client'
import { useEffect, useRef, useState } from 'react'
import { sb } from '@/lib/supabase'
import { charger, creerSynchro, type Tout } from '@/lib/donnees'
import { demarrer } from '@/moteur/moteur'
import { LOGOS } from '@/moteur/logos'

type Ecran = 'attente' | 'connexion' | 'sas' | 'ferme'

async function equipe(corps: Record<string, unknown>) {
  const { data, error } = await sb.functions.invoke('equipe', { body: corps })
  if (error) {
    let m = error.message
    try { const j = await (error as any).context.json(); if (j?.erreur) m = j.erreur } catch {}
    throw new Error(m)
  }
  if (data?.erreur) throw new Error(data.erreur)
  return data
}
const ok = async (q: PromiseLike<{ error: any }>) => { const { error } = await q; if (error) throw new Error(error.message) }

export default function Sas() {
  const [ecran, setEcran] = useState<Ecran>('attente')
  const [message, setMessage] = useState('')
  const zone = useRef<HTMLElement>(null)
  const vivant = useRef<{ arreter: () => void } | null>(null)
  const pret = useRef<{ uid: string; tout: Tout } | null>(null)

  useEffect(() => {
    let uid: string | null = null
    const { data } = sb.auth.onAuthStateChange((_e, session) => {
      const id = session?.user?.id || ''
      if (id === uid) return
      uid = id
      vivant.current?.arreter(); vivant.current = null
      if (!id) { document.documentElement.setAttribute('data-th', 'zak'); setEcran('connexion'); return }
      setEcran('attente')
      setTimeout(() => ouvrir(id), 0)
    })
    return () => { data.subscription.unsubscribe(); vivant.current?.arreter() }
  }, [])

  async function ouvrir(uid: string) {
    let tout: Tout | null = await charger(uid)
    if (!tout || !tout.profil.actif) { setMessage(tout ? 'Ton compte est désactivé. Vois avec Zak.' : 'Ce compte n\'a pas encore de fiche dans le sas. Vois avec Zak.'); setEcran('ferme'); return }
    pret.current = { uid, tout }
    setEcran('sas')
  }

  useEffect(() => {
    if (ecran === 'sas' && zone.current && pret.current) { const p = pret.current; pret.current = null; lancer(p.uid, p.tout) }
  }, [ecran])

  function lancer(uid: string, tout: Tout) {
    let t = tout
    let moteur: any = null, arrete = false, minuteur: any = null
    const patron = () => t.profil.role_id === 'patron'
    const niveau = (p: string) => (patron() ? 2 : t.droits[p]?.niveau || 0)
    const toutP = (p: string) => patron() || ((t.droits[p]?.niveau || 0) > 0 && t.droits[p]?.portee === 'tout')
    const synchro = creerSynchro({ moi: uid, niveau, tout: toutP, statut: (x) => moteur?.statut(x), echec: () => recharger(true) })

    async function recharger(force = false): Promise<void> {
      if (arrete) return
      if (!force && (synchro.occupe() || moteur?.enSaisie())) { clearTimeout(minuteur); minuteur = setTimeout(() => recharger(), 1200); return }
      const n = await charger(uid)
      if (arrete) return
      if (!n || !n.profil.actif) { arreter(); setMessage('Ton compte est désactivé. Vois avec Zak.'); setEcran('ferme'); return }
      t = n; ctx.profil = n.profil
      synchro.reference(n.etat)
      moteur.remplacer(n.etat, n.graine)
    }
    const ctx: any = {
      app: zone.current!, etat: t.etat, graine: t.graine, logos: LOGOS, profil: t.profil,
      get patron() { return patron() },
      get pages() { return Object.keys(t.droits) },
      niveau, tout: toutP,
      equipe: () => t.equipe.filter((p) => p.actif && p.id !== uid),
      equipeTous: () => t.equipe, roles: () => t.roles, pagesListe: () => t.pages,
      droitsDe: (id: string) => Object.fromEntries(t.droitsTous.filter((x) => x.profil_id === id).map((x) => [x.page_id, x])),
      alias: () => t.equipe.map((p) => p.alias).filter(Boolean),
      reparateurs: () => t.equipe.filter((p) => p.actif && t.droitsTous.some((x) => x.profil_id === p.id && x.page_id === 'gcs-atelier' && x.niveau > 0)),
      repDefaut: (e: any) => (patron() || toutP('gcs-atelier') ? '' : uid),
      sauver: (e: any) => synchro.sauver(e),
      rendu: (v: string) => document.documentElement.setAttribute('data-vue', v),
      recharger: () => recharger(true),
      api: {
        creer: (c: any) => equipe({ action: 'creer', ...c }),
        motDePasse: (id: string, mot_de_passe: string) => equipe({ action: 'motdepasse', id, mot_de_passe }),
        actif: (id: string, actif: boolean) => equipe({ action: 'actif', id, actif }),
        role: (id: string, role_id: string) => equipe({ action: 'role', id, role_id }),
        modele: (id: string, role_id: string) => equipe({ action: 'modele', id, role_id }),
        creerRole: (nom: string) => ok(sb.from('roles').insert({ id: nom.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || crypto.randomUUID(), nom })),
        majProfil: (id: string, champs: any) => ok(sb.from('profils').update(champs).eq('id', id)),
        droit: (profil_id: string, page_id: string, niveau: number, portee: string) => ok(sb.from('droits').upsert({ profil_id, page_id, niveau, portee })),
        journal: async () => { const { data, error } = await sb.from('journal').select('*').order('quand', { ascending: false }).limit(200); if (error) throw new Error(error.message); return data },
        agents: async () => {
          const depuis = new Date(Date.now() - 31 * 864e5).toISOString().slice(0, 10)
          const [g, r, j] = await Promise.all([sb.from('agents_general').select('*').eq('id', 1).maybeSingle(), sb.from('agents_reglages').select('*'), sb.from('agents_journal').select('*').gte('jour', depuis).order('cree_le', { ascending: false }).limit(1000)])
          const e = g.error || r.error || j.error; if (e) throw new Error(e.message)
          return { general: g.data, reglages: r.data || [], journal: j.data || [] }
        },
        agentsGeneral: (champs: any) => ok(sb.from('agents_general').update(champs).eq('id', 1)),
        agentActif: (agent: string, espace: string, actif: boolean) => ok(sb.from('agents_reglages').update({ actif }).eq('agent', agent).eq('espace', espace)),
        jarvis: async (question: string, espace: string | null, avant: any[]) => {
          const { data } = await sb.auth.getSession()
          const r = await fetch('/api/jarvis', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (data.session?.access_token || '') }, body: JSON.stringify({ question, espace, avant }) })
          const j = await r.json().catch(() => ({}))
          if (!r.ok) throw new Error(j.message || 'Jarvis n\'a pas pu répondre.')
          return j
        },
        agentVente: async () => {
          const { data } = await sb.auth.getSession()
          const r = await fetch('/api/agent-vente', { method: 'POST', headers: { authorization: 'Bearer ' + (data.session?.access_token || '') } })
          const j = await r.json().catch(() => ({}))
          if (!r.ok) throw new Error(j.message || 'L\'Agent Vente n\'a pas pu répondre.')
          return j
        },
        agentVenteDerniers: async () => { const { data } = await sb.from('agents_journal').select('cree_le, jour, profil_id, detail').eq('agent', 'vente').eq('statut', 'ok').order('cree_le', { ascending: false }).limit(6); return data || [] },
        agentsEtat: async () => { const { data } = await sb.from('agents_reglages').select('agent, espace, actif'); const g = await sb.from('agents_general').select('tout_coupe, questions_par_jour').eq('id', 1).maybeSingle(); return { reglages: data || [], general: g.data } },
        monMotDePasse: (password: string) => ok(sb.auth.updateUser({ password })),
        deconnexion: () => sb.auth.signOut(),
        monEmail: (email: string) => equipe({ action: 'email', email }),
        emailDe: (id: string, email: string) => equipe({ action: 'email', id, email }),
        scanner: async (video: HTMLVideoElement, surCode: (code: string) => void) => {
          const { BrowserMultiFormatReader } = await import('@zxing/browser')
          const lecteur = new BrowserMultiFormatReader()
          const c = await lecteur.decodeFromConstraints({ video: { facingMode: { ideal: 'environment' } } }, video, (r) => { if (r) surCode(r.getText()) })
          return () => c.stop()
        },
        reglage: (langue: string | null, tuto: boolean | null) => ok(sb.rpc('mon_reglage', { p_langue: langue, p_tuto: tuto })),
        photoUrl: async (chemin: string) => { const { data, error } = await sb.storage.from('flotte').createSignedUrl(chemin, 3600); if (error) throw new Error(error.message); return data.signedUrl },
        photoEnvoyer: async (id: string, image: Blob) => { const chemin = id + '-' + Date.now() + '.jpg'; const { error } = await sb.storage.from('flotte').upload(chemin, image, { contentType: 'image/jpeg' }); if (error) throw new Error(error.message); return chemin },
        photoOter: (chemin: string) => sb.storage.from('flotte').remove([chemin]),
      },
    }
    synchro.reference(t.etat)
    moteur = demarrer(ctx)
    const canal = sb.channel('sas').on('postgres_changes', { event: '*', schema: 'public' }, () => { clearTimeout(minuteur); minuteur = setTimeout(() => recharger(), 600) }).subscribe()
    const retour = () => { if (document.visibilityState === 'visible') recharger() }
    document.addEventListener('visibilitychange', retour)
    function arreter() { arrete = true; ['menu', 'barre-bas', 'cote', 'fete', 'tuto'].forEach((i) => document.getElementById(i)?.remove()); document.documentElement.classList.remove('sas-on', 'menu-on'); clearTimeout(minuteur); sb.removeChannel(canal); document.removeEventListener('visibilitychange', retour) }
    vivant.current = { arreter }
  }

  if (ecran === 'sas') return <main id="app" key="sas" ref={zone} />
  if (ecran === 'attente') return <main id="app"><p className="load">Ouverture du sas…</p></main>
  if (ecran === 'ferme') return (
    <main id="app"><div className="panel"><section className="card"><h2>Accès fermé</h2><p className="grand">{message}</p>
      <button className="btn sec" type="button" onClick={() => sb.auth.signOut()}>Me déconnecter</button></section></div></main>
  )
  return <Connexion />
}

function Connexion() {
  const [email, setEmail] = useState(''), [mdp, setMdp] = useState(''), [err, setErr] = useState(''), [envoi, setEnvoi] = useState(false)
  async function entrer(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setEnvoi(true)
    const { error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: mdp })
    setEnvoi(false)
    if (error) setErr(/invalid/i.test(error.message) ? 'E-mail ou mot de passe incorrect.' : /banned/i.test(error.message) ? 'Ton compte est désactivé. Vois avec Zak.' : error.message)
  }
  return (
    <main id="app">
      <header className="cadre"><div className="haut"><div><h1 className="sas">Le sas</h1><p className="sous">Connecte-toi pour entrer.</p></div></div></header>
      <div className="panel">
        <form className="card form" onSubmit={entrer}>
          <h2>Connexion</h2>
          <label>E-mail<input className="in" type="email" autoComplete="username" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Mot de passe<input className="in" type="password" autoComplete="current-password" value={mdp} onChange={(e) => setMdp(e.target.value)} required /></label>
          <button className="btn" type="submit" disabled={envoi}>{envoi ? 'Connexion…' : 'Entrer'}</button>
          <p className="hint">{err}</p>
          <p className="note">Pas de compte ? Seul Zak peut en créer un.</p>
        </form>
      </div>
    </main>
  )
}
