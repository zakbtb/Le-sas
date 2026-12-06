// Test des droits, rôle par rôle, directement contre la base (comme quelqu'un qui « bricole l'adresse »).
import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
const U = process.env.NEXT_PUBLIC_SUPABASE_URL, K = process.env.NEXT_PUBLIC_SUPABASE_KEY
const S = process.env.SAS_TMP || '.'
const client = () => createClient(U, K, { auth: { persistSession: false } })
const MDP = process.env.SAS_TEST_MDP
let ok = 0, ko = 0
const verif = (nom, cond, detail = '') => { cond ? ok++ : ko++; console.log((cond ? '  ✔ ' : '  ✘ ') + nom + (cond ? '' : '  → ' + detail)) }
const compte = async (c, t) => { const { data, error } = await c.from(t).select('*'); return error ? 'refus' : data.length }

const patron = client()
{ const { error } = await patron.auth.signInWithPassword({ email: process.env.SAS_PATRON_EMAIL, password: process.env.SAS_PATRON_MDP }); if (error) throw error }
const fn = async (c, corps) => { const { data, error } = await c.functions.invoke('equipe', { body: corps }); if (error) { try { return await error.context.json() } catch { return { erreur: error.message } } } return data }

const ROLES = [['stagiaire', 'Moussa (test)'], ['vendeur', 'Vendeur (test)'], ['reparateur', 'Réparateur (test)'], ['gerant-martin', 'Nassim (test)'], ['employe-marche', 'Employé (test)'], ['vendeur', 'Vendeur 2 (test)']]
const C = {}
console.log('Création des comptes de test')
for (const [role, nom] of ROLES) {
  const email = `test-${nom.split(' ')[0].toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}${nom.includes('2') ? '2' : ''}@sas-test.example`
  let r = await fn(patron, { action: 'creer', nom, email, mot_de_passe: MDP, role_id: role })
  if (r.erreur && !/existe déjà/.test(r.erreur)) throw new Error(r.erreur)
  const c = client(); const { data, error } = await c.auth.signInWithPassword({ email, password: MDP }); if (error) throw error
  C[nom] = { c, id: data.user.id, email }
  console.log('  ' + nom + ' : ' + role)
}
await patron.from('profils').update({ alias: 'Moussa' }).eq('id', C['Moussa (test)'].id)
const TABLES = ['taches', 'previsions', 'boites', 'clients', 'colis', 'ventes', 'rachats', 'atelier_jours', 'atelier_primes', 'stag_taches', 'fournisseurs', 'produits', 'factures', 'ventes_rayon', 'planning_equipe', 'releves', 'vehicules', 'reservations', 'plan_taches', 'journal', 'archives', 'profils', 'droits', 'reglages']
const vues = {}
for (const nom of ['patron', ...Object.keys(C)]) { const c = nom === 'patron' ? patron : C[nom].c; vues[nom] = {}; for (const t of TABLES) vues[nom][t] = await compte(c, t) }
console.log('\nCe que chaque compte peut lire (nombre de lignes par table)')
console.log('table'.padEnd(17) + ['patron', ...Object.keys(C)].map((n) => n.split(' ')[0].slice(0, 9).padStart(10)).join(''))
for (const t of TABLES) console.log(t.padEnd(17) + ['patron', ...Object.keys(C)].map((n) => String(vues[n][t]).padStart(10)).join(''))

const st = C['Moussa (test)'], ve = C['Vendeur (test)'], ve2 = C['Vendeur 2 (test)'], re = C['Réparateur (test)'], na = C['Nassim (test)'], em = C['Employé (test)']
const refuse = async (q) => { const { data, error } = await q.select(); return !!error || !data || data.length === 0 }
const passe = async (q) => { const { data, error } = await q.select(); return !error && data && data.length > 0 ? true : (error?.message || '0 ligne') }

console.log('\nStagiaire')
verif('ne voit ni prévisionnel, ni argent, ni ventes, ni journal', vues['Moussa (test)'].previsions === 0 && vues['Moussa (test)'].ventes_rayon === 0 && vues['Moussa (test)'].ventes === 0 && vues['Moussa (test)'].journal === 0)
verif('voit ses tâches et « Les deux », pas celles de Samy', await (async () => { const { data } = await st.c.from('stag_taches').select('qui'); return data.length > 0 && data.every((x) => x.qui === 'Moussa' || x.qui === 'Les deux') })())
const { data: tMoussa } = await st.c.from('stag_taches').select('id, jour').eq('qui', 'Moussa').not('jour', 'is', null).limit(1)
const { data: tSamy } = await patron.from('stag_taches').select('id, jour').eq('qui', 'Samy').limit(1)
verif('coche une de ses tâches', await passe(st.c.from('stag_coches').insert({ jour: tMoussa[0].jour, tache_id: tMoussa[0].id })) === true)
verif('ne peut pas cocher une tâche de Samy', await refuse(st.c.from('stag_coches').insert({ jour: tSamy[0].jour, tache_id: tSamy[0].id })))
verif('ne peut pas modifier le texte d\'une tâche', await refuse(st.c.from('stag_taches').update({ texte: 'piraté' }).eq('id', tMoussa[0].id)))
verif('ajoute une demande client', await passe(st.c.from('clients').insert({ client: 'Client de test', demande: 'Essai', tel: '00 00 00 00 00' })) === true)
verif('ajoute un colis', await passe(st.c.from('colis').insert({ nom: 'Colis de test' })) === true)
verif('ne peut pas ajouter une tâche GCS', await refuse(st.c.from('taches').insert({ texte: 'piraté', espace: 'gcs', type: 'jour' })))
verif('ne peut pas se donner des droits', await refuse(st.c.from('droits').upsert({ profil_id: st.id, page_id: 'previsions', niveau: 2 })))
verif('ne peut pas se nommer patron', await refuse(st.c.from('profils').update({ role_id: 'patron' }).eq('id', st.id)))
verif('ne peut pas créer de compte', !!(await fn(st.c, { action: 'creer', nom: 'x', email: 'x@sas-test.example', mot_de_passe: 'motdepasse1', role_id: 'vendeur' })).erreur)

console.log('\nVendeur')
verif('saisit une vente à son nom', await passe(ve.c.from('ventes').insert({ vendeur_id: ve.id, quoi: 'Hydrogel test', type: 'Hydrogel', marge: 14 })) === true)
verif('saisit un rachat à son nom', await passe(ve.c.from('rachats').insert({ vendeur_id: ve.id, modele: 'iPhone 12 test', prix: 100, plafond: 120 })) === true)
verif('ne peut pas saisir une vente au nom d\'un autre', await refuse(ve.c.from('ventes').insert({ vendeur_id: ve2.id, quoi: 'Fraude', marge: 99 })))
await ve2.c.from('ventes').insert({ vendeur_id: ve2.id, quoi: 'Coque test', type: 'Coque', marge: 8 })
verif('ne voit que ses ventes à lui', await (async () => { const { data } = await ve.c.from('ventes').select('vendeur_id'); return data.length === 1 && data[0].vendeur_id === ve.id })())
verif('l\'autre vendeur ne voit que les siennes', await (async () => { const { data } = await ve2.c.from('ventes').select('vendeur_id'); return data.length === 1 && data[0].vendeur_id === ve2.id })())
verif('le patron voit les deux', await (async () => { const { data } = await patron.from('ventes').select('id'); return data.length === 2 })())
verif('ne peut pas changer la vente d\'un autre', await refuse(ve.c.from('ventes').update({ marge: 0 }).eq('vendeur_id', ve2.id)))
verif('voit les clients', vues['Vendeur (test)'].clients > 0)
verif('ne voit ni prévisionnel, ni atelier, ni Marché, ni boîtes pros', ['previsions', 'atelier_primes', 'produits', 'factures', 'boites', 'releves'].every((t) => vues['Vendeur (test)'][t] === 0))
verif('ne peut pas changer le taux général', await refuse(ve.c.from('reglages').update({ valeur: 90 }).eq('cle', 'vendeur.taux')))

console.log('\nRéparateur')
const j = await re.c.from('atelier_jours').insert({ reparateur_id: re.id, date: '2026-12-06', fixe: 20 }).select()
verif('ouvre sa journée', !j.error && j.data.length === 1, j.error?.message)
verif('ajoute une réparation', await passe(re.c.from('atelier_lignes').insert({ jour_id: j.data[0].id, modele: 'iPhone 13 test', rep: 'batterie', nom: 'Batterie', prime: 4 })) === true)
verif('lit le barème', vues['Réparateur (test)'].atelier_primes === 12)
verif('ne peut pas changer le barème', await refuse(re.c.from('atelier_primes').update({ prime: 500 }).eq('id', 'batterie')))
verif('ne peut pas ouvrir une journée pour un autre', await refuse(re.c.from('atelier_jours').insert({ reparateur_id: ve.id, date: '2026-12-05' })))
verif('le vendeur ne voit pas sa paie', await (async () => { const { data } = await ve.c.from('atelier_jours').select('id'); return data.length === 0 })())
verif('ne voit ni clients, ni ventes, ni prévisionnel', ['clients', 'ventes', 'previsions', 'boites'].every((t) => vues['Réparateur (test)'][t] === 0))

console.log('\nGérant de Martin Market')
verif('saisit le relevé du soir', await passe(na.c.from('releves').upsert({ date: '2026-12-06', ca: 123, clients: 10 })) === true)
verif('voit les tâches de Martin Market seulement', await (async () => { const { data } = await na.c.from('taches').select('espace'); return data.length === 6 && data.every((x) => x.espace === 'martin') })())
verif('coche une case du plan des six semaines', await passe(na.c.from('plan_taches').update({ fait: true }).eq('plan', 'martin').eq('ancien_id', 's0a')) === true)
verif('ne peut pas toucher au Cap 31 décembre', await refuse(na.c.from('plan_taches').update({ fait: false }).eq('plan', 'cap').eq('ancien_id', 's0a')))
verif('ne voit ni prévisionnel, ni GCS, ni Marché, ni Location', ['previsions', 'clients', 'boites', 'produits', 'factures', 'vehicules', 'ventes'].every((t) => vues['Nassim (test)'][t] === 0))

console.log('\nEmployé du Marché')
verif('voit le planning', vues['Employé (test)'].planning_equipe === 4)
verif('ne peut pas modifier le planning', await refuse(em.c.from('planning_equipe').update({ nom: 'piraté' }).neq('nom', '')))
verif('ne voit aucune tâche tant qu\'on ne lui en donne pas', vues['Employé (test)'].taches === 0)
const { data: tm } = await patron.from('taches').select('id').eq('espace', 'marche').eq('fait', false).limit(1)
await patron.from('taches').update({ assigne_a: em.id }).eq('id', tm[0].id)
verif('voit la tâche qu\'on lui donne, et seulement elle', await (async () => { const { data } = await em.c.from('taches').select('id'); return data.length === 1 && data[0].id === tm[0].id })())
verif('peut la cocher', await passe(em.c.from('taches').update({ fait: true, fait_le: '2026-12-06' }).eq('id', tm[0].id)) === true)
verif('ne peut pas en changer le texte', await refuse(em.c.from('taches').update({ texte: 'piraté' }).eq('id', tm[0].id)))
verif('ne peut pas la supprimer', await refuse(em.c.from('taches').delete().eq('id', tm[0].id)))
verif('ne voit ni argent, ni produits, ni factures, ni prévisionnel', ['ventes_rayon', 'produits', 'factures', 'previsions', 'fournisseurs'].every((t) => vues['Employé (test)'][t] === 0))

console.log('\nJournal et compte désactivé')
const { data: jr } = await patron.from('journal').select('qui, table_nom, action').order('quand', { ascending: false }).limit(50)
verif('le journal a noté les saisies avec leur auteur', jr.some((x) => x.qui === ve.id && x.table_nom === 'ventes') && jr.some((x) => x.qui === st.id && x.table_nom === 'clients'))
verif('chaque ligne garde qui l\'a saisie', await (async () => { const { data } = await patron.from('ventes').select('cree_par, vendeur_id, cree_le'); return data.every((x) => x.cree_par === x.vendeur_id && x.cree_le) })())
verif('avant : le stagiaire lit les clients', (await compte(st.c, 'clients')) > 0)
await fn(patron, { action: 'actif', id: st.id, actif: false })
verif('désactivé : il ne lit plus rien, avec la même session', (await compte(st.c, 'clients')) === 0 && (await compte(st.c, 'stag_taches')) === 0)
verif('désactivé : il n\'écrit plus rien', await refuse(st.c.from('colis').insert({ nom: 'après désactivation' })))
verif('désactivé : il ne peut plus se reconnecter', !!(await client().auth.signInWithPassword({ email: st.email, password: MDP })).error)

console.log(`\nRésultat : ${ok} vérifications réussies, ${ko} ratées.`)
fs.writeFileSync(S + '/comptes_test.json', JSON.stringify({ MDP, comptes: Object.fromEntries(Object.entries(C).map(([n, v]) => [n, { id: v.id, email: v.email }])) }))
