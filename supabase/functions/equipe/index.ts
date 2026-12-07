// Gestion des comptes : réservée au patron, sauf changer sa propre adresse e-mail. La clé d'administration reste ici, côté Supabase, jamais dans le site.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const rep = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
    const c = await req.json()

    async function creerCompte(email: string, mdp: string, nom: string, role_id: string, par: string | null) {
      await admin.rpc('sas_inviter', { e: email })
      const { data, error } = await admin.auth.admin.createUser({ email, password: mdp, email_confirm: true })
      if (error) throw new Error(/already/i.test(error.message) ? 'Un compte existe déjà avec cet e-mail.' : error.message)
      const id = data.user.id
      const { error: e2 } = await admin.from('profils').insert({ id, nom, email, role_id, cree_par: par })
      if (e2) { await admin.auth.admin.deleteUser(id); throw new Error(e2.message) }
      await poserDroits(id, role_id)
      return id
    }
    async function poserDroits(id: string, role_id: string) {
      await admin.from('droits').delete().eq('profil_id', id)
      const { data: m } = await admin.from('roles_droits').select('page_id, niveau, portee').eq('role_id', role_id)
      if (m?.length) await admin.from('droits').insert(m.map((x) => ({ ...x, profil_id: id })))
    }

    // Tout premier compte : possible une seule fois, tant qu'aucun patron n'existe.
    if (c.action === 'premier') {
      const { count } = await admin.from('profils').select('id', { count: 'exact', head: true }).eq('role_id', 'patron')
      if (count) return rep({ erreur: 'Un patron existe déjà.' }, 403)
      if (!c.email || !c.nom || String(c.mot_de_passe || '').length < 8) return rep({ erreur: 'Il manque le nom, l\'e-mail ou un mot de passe de 8 caractères.' }, 400)
      return rep({ id: await creerCompte(c.email, c.mot_de_passe, c.nom, 'patron', null) })
    }

    const jeton = (req.headers.get('Authorization') || '').replace('Bearer ', '')
    const { data: u } = await admin.auth.getUser(jeton)
    if (!u?.user) return rep({ erreur: 'Connecte-toi.' }, 401)
    const { data: moi } = await admin.from('profils').select('id, role_id, actif').eq('id', u.user.id).maybeSingle()
    if (!moi || !moi.actif) return rep({ erreur: 'Compte désactivé.' }, 403)

    // Changer une adresse e-mail : chacun pour soi, le patron pour tout le monde.
    if (c.action === 'email') {
      const cibleId = c.id || moi.id
      if (cibleId !== moi.id && moi.role_id !== 'patron') return rep({ erreur: 'Réservé au patron.' }, 403)
      const email = String(c.email || '').trim().toLowerCase()
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return rep({ erreur: 'Cette adresse e-mail n\'est pas valable.' }, 400)
      const { data: p0 } = await admin.from('profils').select('id, nom').eq('id', cibleId).maybeSingle()
      if (!p0) return rep({ erreur: 'Compte introuvable.' }, 404)
      const { error } = await admin.auth.admin.updateUserById(cibleId, { email, email_confirm: true })
      if (error) return rep({ erreur: /already|registered|exists|duplicate/i.test(error.message) ? 'Un compte existe déjà avec cet e-mail.' : error.message }, 400)
      const { error: e2 } = await admin.from('profils').update({ email, modifie_par: moi.id }).eq('id', cibleId)
      if (e2) throw e2
      await admin.from('journal').insert({ qui: moi.id, table_nom: 'profils', action: 'update', ligne_id: cibleId, donnees: { nom: p0.nom, quoi: 'adresse e-mail changée' } })
      return rep({ ok: true })
    }
    if (moi.role_id !== 'patron') return rep({ erreur: 'Réservé au patron.' }, 403)
    const note = (action: string, ligne_id: string, donnees: unknown) => admin.from('journal').insert({ qui: moi.id, table_nom: 'profils', action, ligne_id, donnees })

    if (c.action === 'creer') {
      if (!c.email || !c.nom || !c.role_id) return rep({ erreur: 'Il manque le nom, l\'e-mail ou le rôle.' }, 400)
      if (String(c.mot_de_passe || '').length < 8) return rep({ erreur: 'Le mot de passe doit faire 8 caractères au moins.' }, 400)
      if (c.role_id === 'patron') return rep({ erreur: 'Il n\'y a qu\'un patron.' }, 400)
      const id = await creerCompte(c.email, c.mot_de_passe, c.nom, c.role_id, moi.id)
      await note('insert', id, { nom: c.nom, email: c.email, role_id: c.role_id })
      return rep({ id })
    }
    if (!c.id) return rep({ erreur: 'Compte manquant.' }, 400)
    const { data: cible } = await admin.from('profils').select('id, nom, role_id').eq('id', c.id).maybeSingle()
    if (!cible) return rep({ erreur: 'Compte introuvable.' }, 404)

    if (c.action === 'motdepasse') {
      if (String(c.mot_de_passe || '').length < 8) return rep({ erreur: 'Le mot de passe doit faire 8 caractères au moins.' }, 400)
      const { error } = await admin.auth.admin.updateUserById(c.id, { password: c.mot_de_passe })
      if (error) throw error
      await note('update', c.id, { nom: cible.nom, quoi: 'mot de passe changé' })
      return rep({ ok: true })
    }
    if (c.action === 'actif') {
      if (c.id === moi.id) return rep({ erreur: 'Tu ne peux pas désactiver ton propre compte.' }, 400)
      const { error } = await admin.from('profils').update({ actif: !!c.actif, modifie_par: moi.id }).eq('id', c.id)
      if (error) throw error
      await admin.auth.admin.updateUserById(c.id, { ban_duration: c.actif ? 'none' : '876000h' })
      await note('update', c.id, { nom: cible.nom, quoi: c.actif ? 'compte réactivé' : 'compte désactivé' })
      return rep({ ok: true })
    }
    if (c.action === 'role') {
      if (cible.role_id === 'patron' || c.role_id === 'patron') return rep({ erreur: 'Le rôle de patron ne se change pas ici.' }, 400)
      const { error } = await admin.from('profils').update({ role_id: c.role_id, modifie_par: moi.id }).eq('id', c.id)
      if (error) throw error
      await poserDroits(c.id, c.role_id)
      await note('update', c.id, { nom: cible.nom, quoi: 'rôle : ' + c.role_id })
      return rep({ ok: true })
    }
    if (c.action === 'modele') {
      if (c.role_id === 'patron') return rep({ erreur: 'Le patron a tout.' }, 400)
      const { data: d } = await admin.from('droits').select('page_id, niveau, portee').eq('profil_id', c.id)
      await admin.from('roles_droits').delete().eq('role_id', c.role_id)
      if (d?.length) await admin.from('roles_droits').insert(d.filter((x) => x.niveau > 0).map((x) => ({ ...x, role_id: c.role_id })))
      return rep({ ok: true })
    }
    return rep({ erreur: 'Action inconnue.' }, 400)
  } catch (e) {
    return rep({ erreur: String((e as Error)?.message || e) }, 500)
  }
})
