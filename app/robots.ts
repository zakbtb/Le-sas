import type { MetadataRoute } from 'next'

// Rien n'est public : aucun moteur de recherche ne doit indexer le sas.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } }
}
