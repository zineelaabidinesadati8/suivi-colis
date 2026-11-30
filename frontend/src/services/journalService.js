// Journal des opérations importantes (qui a fait quoi, et quand).
// Enregistré dans le navigateur ; à remplacer par l'API.
const KEY = 'swifttrack_journal';
const MAX = 500;

export function getJournal() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

// entite : 'Colis', 'Livreur', 'Client', 'Tarifs', 'Assistance', 'Paramètres'...
export function logOperation({ par, parId = null, entite, action, cible = '', detail = '' }) {
  const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: new Date().toISOString(), par, parId, entite, action, cible, detail };
  try {
    localStorage.setItem(KEY, JSON.stringify([entry, ...getJournal()].slice(0, MAX)));
  } catch {
    // stockage plein ou indisponible : l'opération elle-même n'est pas bloquée
  }
  return entry;
}

export const getJournalFor = (cible) => getJournal().filter((e) => e.cible === cible);
