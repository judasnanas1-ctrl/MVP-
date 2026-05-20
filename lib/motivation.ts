export const GENERIC_QUOTES = [
  "Chaque jour sans rechute est une victoire sur toi-même.",
  "Tu es plus fort que l'impulsion du moment.",
  "La discipline d'aujourd'hui forge la liberté de demain.",
  "Un pas à la fois — tu n'as pas besoin d'être parfait, seulement constant.",
  "Cette envie passera. Toi, tu resteras debout.",
  "Tu mérites une vie alignée avec tes valeurs.",
  "Chaque refus à l'impulsion renforce ton estime de toi.",
  "Tu as déjà tenu plus longtemps que tu ne le pensais — continue.",
  "La vraie force, c'est de choisir ce qui compte vraiment pour toi.",
  "Ton futur toi te remerciera pour ce choix d'aujourd'hui.",
  "L'envie n'est pas un ordre — c'est une vague, laisse-la passer.",
  "Tu n'es pas seul dans ce combat, et tu progresses.",
  "Recommencer n'efface pas tes progrès — tu apprends à chaque fois.",
  "Ta volonté s'entraîne à chaque fois que tu résistes.",
  "Ce que tu construis maintenant, personne ne pourra te l'enlever.",
  "Tu vaux plus qu'un moment de faiblesse.",
  "Respire. Attends dix minutes. L'urgence mentira moins.",
  "Tes objectifs valent plus qu'un plaisir instantané.",
  "Chaque jour propre est un investissement dans ta confiance.",
  "Tu as le pouvoir de choisir qui tu veux devenir.",
] as const

export interface MotivationProfile {
  name?: string
  reason?: string
  motivation?: string
  duration?: string
}

function getDayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function hashString(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash
}

function buildQuotePool(profile: MotivationProfile | null): string[] {
  const pool = [...GENERIC_QUOTES]

  if (profile?.reason?.trim()) {
    pool.push(`Souviens-toi pourquoi tu fais ça : ${profile.reason.trim()}`)
  }
  if (profile?.motivation?.trim()) {
    pool.push(profile.motivation.trim())
  }
  if (profile?.duration?.trim()) {
    pool.push(`Objectif : tenir ${profile.duration.trim()}. Tu peux y arriver.`)
  }
  if (profile?.name?.trim()) {
    pool.push(`${profile.name.trim()}, ta détermination fait la différence.`)
  }

  return pool
}

/** Citation stable pour la journée (change à minuit, locale navigateur). */
export function getDailyQuote(profile: MotivationProfile | null, date = new Date()): string {
  const pool = buildQuotePool(profile)
  const index = hashString(getDayKey(date)) % pool.length
  return pool[index]
}
