// Les demandes sont enregistrées dans le navigateur.
// À remplacer par un appel à l'API pour les transmettre à l'administration.
const KEY = 'swifttrack_reclamations';

export const TICKET_STATUTS = ['Ouvert', 'En cours', 'Résolu', 'Fermé'];

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

const writeAll = (list) => localStorage.setItem(KEY, JSON.stringify(list));

// Les anciennes demandes n'ont ni statut ni réponses
const normalize = (r) => ({ ...r, statut: r.statut ?? 'Ouvert', reponses: r.reponses ?? [] });

export const getRequests = (clientId) => readAll().filter((r) => r.clientId === clientId).map(normalize);
export const getAllRequests = () => readAll().map(normalize);

export function createRequest(clientId, data) {
  const request = { ...data, id: Date.now(), clientId, date: new Date().toISOString(), statut: 'Ouvert', reponses: [] };
  writeAll([request, ...readAll()]);
  return request;
}

function patch(id, change) {
  writeAll(readAll().map((r) => (r.id === id ? change(normalize(r)) : r)));
}

// Réponse de l'administration : passe la demande « En cours » si elle était ouverte
export function replyToRequest(id, message, auteur) {
  const date = new Date().toISOString();
  patch(id, (r) => ({
    ...r,
    statut: r.statut === 'Ouvert' ? 'En cours' : r.statut,
    reponses: [...r.reponses, { date, par: auteur.nom, parId: auteur.id, message }],
    dateMiseAJour: date,
  }));
}

export function setRequestStatus(id, statut) {
  patch(id, (r) => ({ ...r, statut, dateMiseAJour: new Date().toISOString() }));
}
