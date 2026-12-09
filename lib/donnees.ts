/* Charge les données de la base dans la forme attendue par le moteur, et renvoie chaque changement vers la base. */
import { sb } from './supabase'

type L = Record<string, any>
export type Profil = { id: string; nom: string; email: string; role_id: string; alias: string | null; taux_commission: number | null; actif: boolean }
export type Droit = { niveau: number; portee: string }
export type Tout = {
  profil: Profil; droits: Record<string, Droit>; etat: L; graine: L
  equipe: Profil[]; roles: L[]; pages: L[]; droitsTous: L[]
}

const MARQUES = ['gcs', 'marche', 'martin', 'location']
const d = (v: any) => v || ''
const nul = (v: any) => (v === '' || v === undefined ? null : v)
const nulnum = (v: any) => (v === '' || v == null ? null : num(v))
const num = (v: any) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0 }

async function lire(table: string, ordre?: string, desc = false): Promise<L[]> {
  let q: any = sb.from(table).select('*')
  if (ordre) q = q.order(ordre, { ascending: !desc })
  const { data, error } = await q
  return error ? [] : data || []
}

export async function charger(uid: string): Promise<Tout | null> {
  const { data: profil } = await sb.from('profils').select('*').eq('id', uid).maybeSingle()
  if (!profil) return null
  const [mesDroits, taches, boites, reglages, primes, aJours, aLignes, clients, colis, sJours, sTaches, sCoches, ventes, rachats, fours, produits,
    factures, courses, vRayon, pEquipe, pCreneaux, releves, pSem, pTaches, vehicules, resas, prev, prevNotes, equipe, roles, pages, droitsTous, tarifsTout, tarifsVente, socR, presR, artTout, artGcs, artMartin, invR, invL, telR, telA] = await Promise.all([
    lire('droits'), lire('taches', 'cree_le'), lire('boites', 'ordre'), lire('reglages'), lire('atelier_primes', 'ordre'), lire('atelier_jours', 'date', true),
    lire('atelier_lignes', 'ordre'), lire('clients', 'cree_le'), lire('colis', 'cree_le'), lire('stag_jours', 'jour'), lire('stag_taches', 'ordre'), lire('stag_coches'),
    lire('ventes', 'cree_le'), lire('rachats', 'cree_le'), lire('fournisseurs', 'ordre'), lire('produits', 'ordre'), lire('factures', 'cree_le'), lire('courses', 'cree_le'),
    lire('ventes_rayon', 'date', true), lire('planning_equipe', 'ordre'), lire('planning_creneaux'), lire('releves', 'date', true), lire('plan_semaines', 'ordre'),
    lire('plan_taches', 'ordre'), lire('vehicules', 'ordre'), lire('reservations', 'cree_le'), lire('previsions'), lire('previsions_notes'),
    lire('profils', 'nom'), lire('roles', 'nom'), lire('pages', 'ordre'), lire('droits'),
    lire('gcs_tarifs', 'ordre'), sb.rpc('tarifs_vente').then((r: any) => (r.error ? [] : r.data || [])),
    lire('societes_reglages'), lire('presences'), lire('articles', 'ordre'),
    sb.rpc('articles_lecture', { p_espace: 'gcs' }).then((r: any) => (r.error ? [] : r.data || [])),
    sb.rpc('articles_lecture', { p_espace: 'martin' }).then((r: any) => (r.error ? [] : r.data || [])),
    lire('inventaires', 'cree_le', true), lire('inventaires_lignes', 'nom'),
    lire('telephones', 'etiquette'), lire('telephones_achats'),
  ])
  const droits: Record<string, Droit> = {}
  mesDroits.filter((x) => x.profil_id === uid).forEach((x) => { droits[x.page_id] = { niveau: x.niveau, portee: x.portee } })
  const regl = (cle: string, def: number) => { const r = reglages.find((x) => x.cle === cle); return r ? num(r.valeur) : def }

  const parRep: L = {}
  aJours.forEach((j) => {
    const k = j.reparateur_id || ''
    ;(parRep[k] = parRep[k] || {})[j.date] = {
      _id: j.id, venu: j.venu, valide: j.valide, fixe: num(j.fixe),
      lignes: aLignes.filter((l) => l.jour_id === j.id).map((l) => ({ id: l.id, modele: l.modele, rep: l.rep, nom: l.nom, prime: num(l.prime), statut: l.statut })),
    }
  })
  const ventesRayon: L = {}
  vRayon.forEach((v) => { (ventesRayon[v.date] = ventesRayon[v.date] || {})[v.rayon] = num(v.montant) })
  const relevesO: L = {}
  releves.forEach((r) => { relevesO[r.date] = { ca: num(r.ca), clients: num(r.clients), _par: r.modifie_par || r.cree_par } })
  const semaine: L = {}
  pEquipe.forEach((p) => { semaine[p.id] = {} })
  pCreneaux.forEach((c) => { if (semaine[c.personne_id]) semaine[c.personne_id][c.jour] = c.code })
  const prevO: L = {}
  MARQUES.forEach((e) => {
    const ligne = (sc: string) => { const p = prev.find((x) => x.espace === e && x.scenario === sc); return { ca: num(p?.ca), marge: num(p?.marge), charges: num(p?.charges), part: num(p?.part), impots: num(p?.impots), fixe: num(p?.fixe), mode: p?.mode || 'part', mois: num(p?.mois) } }
    prevO[e] = { reel: ligne('reel'), moyen: { ...ligne('moyen'), _la: prev.some((x) => x.espace === e && x.scenario === 'moyen') }, cible: ligne('cible'), note: d(prevNotes.find((x) => x.espace === e)?.note) }
  })
  const faitPlan = (plan: string) => { const o: L = {}; pTaches.filter((t) => t.plan === plan && t.fait).forEach((t) => { o[t.id] = true }); return o }
  const semaines = (plan: string) => pSem.filter((w) => w.plan === plan).map((w) => ({
    id: w.id, from: d(w.debut), to: d(w.fin), dates: w.dates, nom: w.nom, prio: w.prio,
    taches: pTaches.filter((t) => t.semaine_id === w.id).map((t) => [t.id, t.texte]),
  }))
  const fait: L = {}
  const faitPar: L = {}
  sCoches.forEach((c) => { fait[c.jour + '|' + c.tache_id] = true; faitPar[c.jour + '|' + c.tache_id] = c.cree_par })
  const sT = (t: L) => ({ id: t.id, t: t.texte, qui: t.qui, _a: t.ancien_id })

  const etat: L = {
    taches: taches.map((t) => ({ id: t.id, t: t.texte, type: t.type, esp: t.espace, imp: t.importance, fait: t.fait, date: t.date, faitLe: d(t.fait_le), ...(t.outil ? { outil: t.outil } : {}), assigne: t.assigne_a, gain: t.gain == null ? null : num(t.gain), _fp: t.fait_par, _par: t.modifie_par || t.cree_par })),
    boites: boites.map((b) => ({ id: b.id, nom: b.nom, cat: b.cat, tel: b.tel, statut: b.statut, contact: b.contact, nb: b.nb, note: b.note, rappel: d(b.rappel), der: d(b.der) })),
    atelier: { fixe: regl('atelier.fixe', 0), pct: regl('atelier.pct', 0), primes: primes.map((p) => ({ id: p.id, nom: p.nom, prime: num(p.prime) })), parRep, jours: {} },
    marche: {
      fours: fours.filter((f) => (f.espace || 'marche') === 'marche').map((f) => ({ id: f.id, nom: f.nom, rayon: f.rayon, prix: f.prix, qualite: f.qualite, fiab: f.fiab, repere: f.repere, note: f.note, contact: f.contact, livraison: f.jour_livraison || '', mini: f.minimum_commande })),
      produits: produits.map((p) => ({ id: p.id, nom: p.nom, rayon: p.rayon, four: p.four_nom, pa: num(p.pa), pv: num(p.pv), stock: num(p.stock), u: p.u, code: p.code_barres || '', seuil: p.seuil, rangement: p.rangement || '' })),
      courses: courses.map((c) => ({ id: c.id, t: c.texte, fait: c.fait })),
      ventes: ventesRayon,
      factures: factures.map((f) => ({ id: f.id, four: f.four_nom, num: f.num, date: d(f.date), montant: num(f.montant), paye: f.paye, note: f.note, _par: f.cree_par })),
    },
    martin: { releves: relevesO, plan: faitPlan('martin') },
    location: {
      flotte: vehicules.filter((v) => v.espace !== 'perso').map((v) => ({ id: v.id, nom: v.nom, cat: v.cat, detail: v.detail, prix: v.prix, etat: v.etat, note: v.note, photo: v.photo || '', plaque: v.plaque || '' })),
      resas: resas.filter((r) => r.espace !== 'perso').map((r) => ({ id: r.id, veh: r.veh_nom, client: r.client, debut: d(r.debut), fin: d(r.fin), montant: num(r.montant), paye: r.paye, _par: r.cree_par })),
    },
    garage: {
      flotte: vehicules.filter((v) => v.espace === 'perso').map((v) => ({ id: v.id, nom: v.nom, cat: v.cat, detail: v.detail, prix: v.prix, etat: v.etat, note: v.note, photo: v.photo || '', plaque: v.plaque || '' })),
      resas: resas.filter((r) => r.espace === 'perso').map((r) => ({ id: r.id, veh: r.veh_nom, client: r.client, debut: d(r.debut), fin: d(r.fin), montant: num(r.montant), paye: r.paye, _par: r.cree_par })),
    },
    tarifs: tarifsTout.length
      ? tarifsTout.map((t) => ({ id: t.id, nom: t.nom, famille: t.famille, pa: t.pa, pv: t.pv, prime: num(t.prime), statut: t.statut, note: t.note || '', ordre: t.ordre }))
      : (tarifsVente as L[]).map((t) => ({ id: t.id, nom: t.nom, famille: t.famille, pv: t.pv, prime: num(t.prime), statut: t.statut, ordre: t.ordre, _lu: true })),
    societe: Object.fromEntries(['gcs', 'marche', 'martin'].map((e) => { const r = socR.find((x) => x.espace === e); return [e, { _la: !!r, adresse: r?.adresse || '', horaires: r?.horaires || {}, objJour: r?.objectif_jour ?? null, objMois: r?.objectif_mois ?? null, accroche: r?.accroche || '', offre: r?.offre || '', regles: r?.regles || '' }] })),
    presences: presR.map((x) => ({ esp: x.espace, qui: x.profil_id, jour: x.jour, code: x.code })),
    fours2: fours.filter((f) => f.espace && f.espace !== 'marche').map((f) => ({ id: f.id, esp: f.espace, nom: f.nom, rayon: f.rayon, contact: f.contact || '', note: f.note || '', livraison: f.jour_livraison || '', mini: f.minimum_commande, ordre: f.ordre })),
    articles: (() => { const vu = new Set(artTout.map((a) => a.id)); const f = (a: L, lu: boolean) => ({ id: a.id, esp: a.espace, nom: a.nom, famille: a.famille || '', four: a.four_nom || '', pa: lu ? undefined : a.pa, pv: a.pv, code: a.code_barres || '', stock: a.stock, seuil: a.seuil, rangement: a.rangement || '', u: a.u || 'pièce', tarif: a.tarif_id || null, ordre: a.ordre, _lu: lu }); return artTout.map((a) => f(a, false)).concat([...(artGcs as L[]), ...(artMartin as L[])].filter((a) => !vu.has(a.id)).map((a) => f(a, true))) })(),
    inventaires: invR.map((i) => ({ id: i.id, esp: i.espace, nom: i.nom, date: i.date, statut: i.statut, validePar: i.valide_par, valideLe: i.valide_le, lignes: invL.filter((l) => l.inventaire_id === i.id).map((l) => ({ id: l.id, source: l.source, ref: l.ref_id, nom: l.nom, code: l.code_barres || '', attendu: l.attendu, compte: l.compte, _par: l.modifie_par || l.cree_par })) })),
    telephones: telR.map((t) => { const a = telA.find((x) => x.telephone_id === t.id); return { id: t.id, eti: t.etiquette || '', modele: t.modele, couleur: t.couleur || '', pile: t.pile, origine: t.origine || '', etat: t.etat || '', afaire: t.a_faire || '', icloud: t.icloud || null, urgent: !!t.urgent, pv: t.pv, pa: a ? a.pa : null, client: t.client_id || null, statut: t.statut, sorti: t.sorti_le || null, notes: t.notes || '' } }),
    prev: prevO,
    vendeur: {
      taux: profil.role_id !== 'patron' && profil.taux_commission != null ? num(profil.taux_commission) : regl('vendeur.taux', 0),
      ventes: ventes.map((v) => ({ id: v.id, date: v.date, quoi: v.quoi, type: v.type, marge: num(v.marge), tarif: v.tarif_id || null, prime: v.prime == null ? null : num(v.prime), _v: v.vendeur_id })),
      rachats: rachats.map((r) => ({ id: r.id, date: r.date, modele: r.modele, qui: r.qui, prix: num(r.prix), plafond: num(r.plafond), statut: r.statut, revente: num(r.revente), dateVente: d(r.date_vente), _v: r.vendeur_id })),
    },
    cap: { fait: faitPlan('cap') },
    clients: clients.map((c) => ({ id: c.id, client: c.client, tel: c.tel, appareil: c.appareil, demande: c.demande, afaire: c.afaire, echeance: d(c.echeance), statut: c.statut, prix: c.prix, notes: c.notes, recu: c.recu, _par: c.cree_par })),
    colis: colis.map((c) => ({ id: c.id, nom: c.nom, tel: c.tel, statut: c.statut, note: c.note, date: c.date, _par: c.cree_par })),
    planning: { equipe: pEquipe.map((p) => ({ id: p.id, nom: p.nom, poste: p.poste, note: p.note, profil: p.profil_id || null })), semaine },
    stagiaires: {
      fait, _par: faitPar,
      routine: sTaches.filter((t) => !t.jour).map(sT),
      jours: sJours.map((j) => ({ d: j.jour, titre: j.titre, taches: sTaches.filter((t) => t.jour === j.jour).map(sT) })),
    },
    _plans: Object.fromEntries(pTaches.map((t) => [t.id, t])),
  }
  return { profil, droits, etat, graine: { semaines: semaines('martin'), capSemaines: semaines('cap') }, equipe: equipe as Profil[], roles, pages, droitsTous }
}

/* ---------- de l'état vers les lignes de la base ---------- */
type Table = { nom: string; cles: string[]; page: string | ((r: L) => string); moi?: boolean; lignes: (e: L, moi: string) => L[] }
const pageTache = (esp: string, type: string) => (esp === 'gcs' ? (type === 'fond' ? 'gcs-fond' : 'gcs-jour') : esp + '-taches')
const uuid = () => crypto.randomUUID()

const TABLES: Table[] = [
  { nom: 'taches', cles: ['id'], page: (r) => pageTache(r.espace, r.type), moi: true, lignes: (e) => e.taches.map((t: L) => ({ id: t.id, texte: t.t, espace: t.esp, type: t.type || 'tache', importance: t.imp, fait: !!t.fait, date: t.date, fait_le: nul(t.faitLe), outil: nul(t.outil), assigne_a: nul(t.assigne), gain: t.gain == null || t.gain === '' ? null : num(t.gain) })) },
  { nom: 'boites', cles: ['id'], page: 'gcs-appels', lignes: (e) => e.boites.map((b: L, i: number) => ({ id: b.id, nom: b.nom, cat: b.cat, tel: d(b.tel), statut: b.statut, contact: d(b.contact), nb: d(b.nb), note: d(b.note), rappel: nul(b.rappel), der: nul(b.der), ordre: i + 1 })) },
  { nom: 'reglages', cles: ['cle'], page: (r) => r.page_id, lignes: (e) => [
    { cle: 'atelier.fixe', valeur: num(e.atelier.fixe), page_id: 'gcs-atelier' }, { cle: 'atelier.pct', valeur: num(e.atelier.pct), page_id: 'gcs-atelier' },
    { cle: 'vendeur.taux', valeur: num(e.vendeur.taux), page_id: 'gcs-vendeur' }] },
  { nom: 'atelier_primes', cles: ['id'], page: 'gcs-atelier', lignes: (e) => e.atelier.primes.map((p: L, i: number) => ({ id: p.id, nom: p.nom, prime: num(p.prime), ordre: i + 1 })) },
  { nom: 'atelier_jours', cles: ['id'], page: 'gcs-atelier', moi: true, lignes: (e) => {
    const r: L[] = []
    Object.keys(e.atelier.parRep).forEach((rep) => Object.keys(e.atelier.parRep[rep]).forEach((date) => {
      const j = e.atelier.parRep[rep][date]; if (!j._id) j._id = uuid()
      r.push({ id: j._id, reparateur_id: rep || null, date, venu: !!j.venu, valide: !!j.valide, fixe: num(j.fixe) })
    }))
    return r } },
  { nom: 'atelier_lignes', cles: ['id'], page: 'gcs-atelier', moi: true, lignes: (e) => {
    const r: L[] = []
    Object.values(e.atelier.parRep).forEach((jours: any) => Object.values(jours).forEach((j: any) => j.lignes.forEach((l: L, i: number) =>
      r.push({ id: l.id, jour_id: j._id, modele: d(l.modele), rep: l.rep, nom: d(l.nom), prime: num(l.prime), statut: l.statut, ordre: i + 1 }))))
    return r } },
  { nom: 'clients', cles: ['id'], page: 'gcs-clients', lignes: (e) => e.clients.map((c: L) => ({ id: c.id, client: c.client, tel: d(c.tel), appareil: d(c.appareil), demande: d(c.demande), afaire: d(c.afaire), echeance: nul(c.echeance), statut: c.statut, prix: d(c.prix), notes: d(c.notes), recu: c.recu })) },
  { nom: 'colis', cles: ['id'], page: 'gcs-colis', lignes: (e) => e.colis.map((c: L) => ({ id: c.id, nom: c.nom, tel: d(c.tel), statut: c.statut, note: d(c.note), date: c.date })) },
  { nom: 'stag_jours', cles: ['jour'], page: 'gcs-stagiaires', lignes: (e) => e.stagiaires.jours.map((j: L) => ({ jour: j.d, titre: d(j.titre) })) },
  { nom: 'stag_taches', cles: ['id'], page: 'gcs-stagiaires', lignes: (e) => {
    const l = (t: L, jour: string | null, i: number) => ({ id: t.id, ancien_id: t._a || t.id, jour, texte: t.t, qui: t.qui, ordre: i + 1 })
    return e.stagiaires.routine.map((t: L, i: number) => l(t, null, i)).concat(...e.stagiaires.jours.map((j: L) => j.taches.map((t: L, i: number) => l(t, j.d, i)))) } },
  { nom: 'stag_coches', cles: ['jour', 'tache_id'], page: 'gcs-stagiaires', moi: true, lignes: (e) => Object.keys(e.stagiaires.fait).filter((k) => e.stagiaires.fait[k]).map((k) => ({ jour: k.split('|')[0], tache_id: k.split('|')[1] })) },
  { nom: 'ventes', cles: ['id'], page: 'gcs-vendeur', moi: true, lignes: (e, moi) => e.vendeur.ventes.map((v: L) => { if (v._v === undefined) v._v = moi; return { id: v.id, vendeur_id: v._v, date: v.date, quoi: d(v.quoi), type: v.type, marge: num(v.marge), tarif_id: v.tarif || null, prime: v.tarif ? num(v.prime) : null } }) },
  { nom: 'rachats', cles: ['id'], page: 'gcs-rachats', moi: true, lignes: (e, moi) => e.vendeur.rachats.map((r: L) => { if (r._v === undefined) r._v = moi; return { id: r.id, vendeur_id: r._v, date: r.date, modele: r.modele, qui: d(r.qui), prix: num(r.prix), plafond: num(r.plafond), statut: r.statut, revente: num(r.revente), date_vente: nul(r.dateVente) } }) },
  { nom: 'gcs_tarifs', cles: ['id'], page: 'gcs-tarifs', lignes: (e) => (e.tarifs || []).filter((t: L) => !t._lu).map((t: L) => ({ id: t.id, nom: t.nom, famille: t.famille, pa: nulnum(t.pa), pv: nulnum(t.pv), prime: num(t.prime), statut: t.statut, note: nul(t.note), ordre: t.ordre })) },
  { nom: 'fournisseurs', cles: ['id'], page: (r: L) => (r.espace === 'marche' ? 'marche-fours' : r.espace + '-parametres'), lignes: (e) => e.marche.fours.map((f: L, i: number) => ({ id: f.id, espace: 'marche', nom: f.nom, rayon: f.rayon, prix: num(f.prix), qualite: num(f.qualite), fiab: num(f.fiab), repere: d(f.repere), note: d(f.note), contact: d(f.contact), jour_livraison: nul(f.livraison), minimum_commande: nulnum(f.mini), ordre: i + 1 }))
    .concat((e.fours2 || []).map((f: L, i: number) => ({ id: f.id, espace: f.esp, nom: f.nom, rayon: f.rayon || 'Autre', prix: 0, qualite: 0, fiab: 0, repere: '', note: d(f.note), contact: d(f.contact), jour_livraison: nul(f.livraison), minimum_commande: nulnum(f.mini), ordre: 100 + i + 1 }))) },
  { nom: 'produits', cles: ['id'], page: 'marche-produits', lignes: (e) => e.marche.produits.map((p: L, i: number) => ({ id: p.id, nom: p.nom, rayon: p.rayon, fournisseur_id: e.marche.fours.find((f: L) => f.nom === p.four)?.id || null, four_nom: p.four || 'Autre', pa: num(p.pa), pv: num(p.pv), stock: num(p.stock), u: p.u || 'kg', code_barres: nul(p.code), seuil: nulnum(p.seuil), rangement: nul(p.rangement), ordre: i + 1 })) },
  { nom: 'factures', cles: ['id'], page: 'marche-achats', lignes: (e) => e.marche.factures.map((f: L) => ({ id: f.id, fournisseur_id: e.marche.fours.find((x: L) => x.nom === f.four)?.id || null, four_nom: f.four || 'Autre', num: d(f.num), date: nul(f.date), montant: num(f.montant), paye: !!f.paye, note: d(f.note) })) },
  { nom: 'courses', cles: ['id'], page: 'marche-achats', lignes: (e) => e.marche.courses.map((c: L) => ({ id: c.id, texte: c.t, fait: !!c.fait })) },
  { nom: 'ventes_rayon', cles: ['date', 'rayon'], page: 'marche-argent', lignes: (e) => { const r: L[] = []; Object.keys(e.marche.ventes).forEach((k) => Object.keys(e.marche.ventes[k]).forEach((ray) => r.push({ date: k, rayon: ray, montant: num(e.marche.ventes[k][ray]) }))); return r } },
  { nom: 'planning_equipe', cles: ['id'], page: 'marche-planning', lignes: (e) => e.planning.equipe.map((p: L, i: number) => ({ id: p.id, nom: p.nom, poste: p.poste, note: d(p.note), profil_id: p.profil || null, ordre: i + 1 })) },
  { nom: 'planning_creneaux', cles: ['personne_id', 'jour'], page: 'marche-planning', lignes: (e) => { const r: L[] = []; e.planning.equipe.forEach((p: L) => { const s = e.planning.semaine[p.id] || {}; Object.keys(s).forEach((j) => { if (s[j]) r.push({ personne_id: p.id, jour: +j, code: s[j] }) }) }); return r } },
  { nom: 'releves', cles: ['date'], page: 'martin-releve', lignes: (e) => Object.keys(e.martin.releves).map((k) => ({ date: k, ca: num(e.martin.releves[k].ca), clients: num(e.martin.releves[k].clients) })) },
  { nom: 'plan_taches', cles: ['id'], page: (r) => (r.plan === 'martin' ? 'martin-plan' : 'perso-cap'), lignes: (e) => Object.values(e._plans).map((t: any) => {
    const f = !!(t.plan === 'martin' ? e.martin.plan : e.cap.fait)[t.id]
    return { id: t.id, plan: t.plan, ancien_id: t.ancien_id, semaine_id: t.semaine_id, texte: t.texte, ordre: t.ordre, fait: f, fait_le: f ? t.fait_le || new Date().toISOString().slice(0, 10) : null } }) },
  { nom: 'societes_reglages', cles: ['espace'], page: (r: L) => r.espace + '-parametres', lignes: (e) => Object.keys(e.societe || {}).filter((k) => { const x = e.societe[k]; return x._la || x.adresse || Object.keys(x.horaires || {}).length || x.objJour != null || x.objMois != null || x.accroche || x.offre || x.regles }).map((k) => { const x = e.societe[k]; return { espace: k, adresse: nul(x.adresse), horaires: x.horaires || {}, objectif_jour: nulnum(x.objJour), objectif_mois: nulnum(x.objMois), accroche: nul(x.accroche), offre: nul(x.offre), regles: nul(x.regles) } }) },
  { nom: 'presences', cles: ['espace', 'profil_id', 'jour'], page: (r: L) => r.espace + '-parametres', lignes: (e) => (e.presences || []).filter((x: L) => x.code).map((x: L) => ({ espace: x.esp, profil_id: x.qui, jour: x.jour, code: x.code })) },
  { nom: 'articles', cles: ['id'], page: (r: L) => r.espace + '-parametres', lignes: (e) => (e.articles || []).filter((a: L) => !a._lu).map((a: L) => ({ id: a.id, espace: a.esp, nom: a.nom, famille: nul(a.famille), fournisseur_id: (e.fours2 || []).find((f: L) => f.esp === a.esp && f.nom === a.four)?.id || null, four_nom: nul(a.four), pa: nulnum(a.pa), pv: nulnum(a.pv), code_barres: nul(a.code), stock: nulnum(a.stock), seuil: nulnum(a.seuil), rangement: nul(a.rangement), u: a.u || 'pièce', tarif_id: a.tarif || null, ordre: a.ordre || 0 })) },
  { nom: 'inventaires', cles: ['id'], page: (r: L) => r.espace + '-parametres', lignes: (e) => (e.inventaires || []).map((i: L) => ({ id: i.id, espace: i.esp, nom: i.nom, date: i.date, statut: i.statut, valide_par: i.validePar || null, valide_le: i.valideLe || null })) },
  { nom: 'inventaires_lignes', cles: ['id'], page: (r: L) => r.espace + '-inventaire', lignes: (e) => (e.inventaires || []).flatMap((i: L) => i.lignes.map((l: L) => ({ id: l.id, inventaire_id: i.id, espace: i.esp, source: l.source, ref_id: l.ref, nom: l.nom, code_barres: nul(l.code), attendu: nulnum(l.attendu), compte: nulnum(l.compte) }))) },
  { nom: 'telephones', cles: ['id'], page: 'gcs-telephones', lignes: (e) => (e.telephones || []).map((t: L) => ({ id: t.id, etiquette: nul(t.eti), modele: t.modele, couleur: nul(t.couleur), pile: t.pile, origine: nul(t.origine), etat: nul(t.etat), a_faire: nul(t.afaire), icloud: t.icloud || null, urgent: !!t.urgent, pv: nulnum(t.pv), client_id: t.client || null, statut: t.statut, sorti_le: t.sorti || null, notes: nul(t.notes) })) },
  { nom: 'telephones_achats', cles: ['telephone_id'], page: 'gcs-parametres', lignes: (e) => (e.telephones || []).filter((t: L) => t.pa != null && t.pa !== '').map((t: L) => ({ telephone_id: t.id, pa: num(t.pa) })) },
  { nom: 'vehicules', cles: ['id'], page: (r: L) => (r.espace === 'perso' ? 'perso-vehicules' : 'location-flotte'), lignes: (e) => [['location', e.location.flotte, 0], ['perso', e.garage?.flotte || [], 100]].flatMap(([esp, liste, base]: any) => liste.map((v: L, i: number) => ({ id: v.id, espace: esp, nom: v.nom, cat: d(v.cat), detail: d(v.detail), prix: d(v.prix), etat: v.etat, note: d(v.note), photo: v.photo || '', plaque: v.plaque || '', ordre: base + i + 1 }))) },
  { nom: 'reservations', cles: ['id'], page: (r: L) => (r.espace === 'perso' ? 'perso-vehicules' : 'location-resas'), lignes: (e) => [['location', e.location], ['perso', e.garage || { flotte: [], resas: [] }]].flatMap(([esp, g]: any) => g.resas.map((r: L) => ({ id: r.id, espace: esp, vehicule_id: g.flotte.find((v: L) => v.nom === r.veh)?.id || null, veh_nom: d(r.veh), client: r.client, debut: r.debut, fin: nul(r.fin), montant: num(r.montant), paye: !!r.paye }))) },
  { nom: 'previsions', cles: ['espace', 'scenario'], page: 'previsions', lignes: (e) => MARQUES.flatMap((m) => ['reel', 'moyen', 'cible'].filter((sc) => { const x = e.prev[m][sc]; return sc !== 'moyen' || (x && (x._la || num(x.ca) || num(x.marge) || num(x.charges) || num(x.part) || num(x.fixe) || num(x.impots) || num(x.mois))) }).map((sc) => ({ espace: m, scenario: sc, ca: num(e.prev[m][sc].ca), marge: num(e.prev[m][sc].marge), charges: num(e.prev[m][sc].charges), part: num(e.prev[m][sc].part), impots: num(e.prev[m][sc].impots), fixe: num(e.prev[m][sc].fixe), mode: e.prev[m][sc].mode || 'part', mois: num(e.prev[m][sc].mois) }))) },
]

type Photo = Map<string, Map<string, string>>
function photographier(e: L, moi: string, peut: (t: Table, r: L) => boolean): { photo: Photo; lignes: Map<string, Map<string, L>> } {
  const photo: Photo = new Map(), lignes = new Map<string, Map<string, L>>()
  TABLES.forEach((t) => {
    const p = new Map<string, string>(), l = new Map<string, L>()
    t.lignes(e, moi).forEach((r) => { if (!peut(t, r)) return; const k = t.cles.map((c) => r[c]).join('|'); p.set(k, JSON.stringify(r)); l.set(k, r) })
    photo.set(t.nom, p); lignes.set(t.nom, l)
  })
  return { photo, lignes }
}

export function creerSynchro(o: { moi: string; niveau: (p: string) => number; tout: (p: string) => boolean; statut: (t: string) => void; echec: () => void }) {
  const peut = (t: Table, r: L) => { const p = typeof t.page === 'function' ? t.page(r) : t.page; return t.moi ? o.niveau(p) >= 2 : o.tout(p) && o.niveau(p) >= 2 }
  let avant: Photo = new Map(), enCours = false, attente: L | null = null, minuteur: any = null

  async function envoyer(e: L) {
    const { photo, lignes } = photographier(e, o.moi, peut)
    const erreurs: string[] = []
    for (const t of TABLES) {
      const a = avant.get(t.nom) || new Map(), n = photo.get(t.nom)!, l = lignes.get(t.nom)!
      const nouveaux: L[] = [], changes: L[] = []
      n.forEach((v, k) => { if (!a.has(k)) nouveaux.push(l.get(k)!); else if (a.get(k) !== v) changes.push(l.get(k)!) })
      if (nouveaux.length) { const { error } = await sb.from(t.nom).insert(nouveaux); if (error) erreurs.push(error.message) }
      for (const r of changes) {
        const cle: L = {}; t.cles.forEach((c) => { cle[c] = r[c] })
        const { error } = await sb.from(t.nom).update(r).match(cle); if (error) erreurs.push(error.message)
      }
    }
    for (const t of TABLES.slice().reverse()) {
      const a = avant.get(t.nom) || new Map(), n = photo.get(t.nom)!
      for (const [k, v] of a) if (!n.has(k)) {
        const r = JSON.parse(v), cle: L = {}; t.cles.forEach((c) => { cle[c] = r[c] })
        const { error } = await sb.from(t.nom).delete().match(cle); if (error) erreurs.push(error.message)
      }
    }
    avant = photo
    return erreurs
  }
  async function tourner() {
    if (enCours || !attente) return
    enCours = true
    const e = attente; attente = null
    o.statut('Enregistrement…')
    let erreurs: string[] = []
    try { erreurs = await envoyer(e) } catch (x: any) { erreurs = [String(x?.message || x)] }
    enCours = false
    if (erreurs.length) { o.statut('Pas enregistré : ' + (/row-level security|permission|seulement cocher/i.test(erreurs[0]) ? 'tu n\'as pas le droit de modifier ça.' : erreurs[0])); o.echec() }
    else if (attente) tourner()
    else o.statut('Enregistré')
  }
  return {
    reference(e: L) { avant = photographier(e, o.moi, peut).photo },
    sauver(e: L) { attente = e; clearTimeout(minuteur); minuteur = setTimeout(tourner, 350) },
    occupe: () => enCours || !!attente,
  }
}
