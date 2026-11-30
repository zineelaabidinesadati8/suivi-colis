// Authentification SIMULÉE côté navigateur : elle n'est pas sécurisée.
// À remplacer par l'API Laravel.
import { ROLES } from '../utils/roles.js';

const MOCK_USERS = [
  { id: 1, nom: 'Client Démo', email: 'client@livrego.test', password: 'client123', role: ROLES.CLIENT },
  { id: 2, nom: 'Livreur Démo', email: 'livreur@livrego.test', password: 'livreur123', role: ROLES.LIVREUR, ville: 'Agadir', telephone: '0600000002' },
  { id: 3, nom: 'Admin Démo', email: 'admin@livrego.test', password: 'admin123', role: ROLES.ADMIN },
  { id: 4, nom: 'Karim Livreur', email: 'karim@livrego.test', password: 'livreur123', role: ROLES.LIVREUR, ville: 'Marrakech', telephone: '0600000004' },
  { id: 5, nom: 'Sanae Livreur', email: 'sanae@livrego.test', password: 'livreur123', role: ROLES.LIVREUR, ville: 'Casablanca', telephone: '0600000005' },
];

const SESSION_KEY = 'swifttrack_user';
const CHANGES_KEY = 'swifttrack_comptes'; // modifications faites dans "Mon compte" ou par l'administrateur
const ADDED_KEY = 'swifttrack_comptes_ajoutes'; // comptes créés par l'administrateur

function readChanges() {
  try {
    return JSON.parse(localStorage.getItem(CHANGES_KEY)) ?? {};
  } catch {
    return {};
  }
}

function saveChanges(id, data) {
  const all = readChanges();
  all[id] = { ...all[id], ...data };
  localStorage.setItem(CHANGES_KEY, JSON.stringify(all));
}

function readAdded() {
  try {
    return JSON.parse(localStorage.getItem(ADDED_KEY)) ?? [];
  } catch {
    return [];
  }
}

const allUsers = () => {
  const changes = readChanges();
  return [...MOCK_USERS, ...readAdded()].map((u) => ({ ...u, ...changes[u.id] }));
};

// Le nouveau mot de passe n'est pas conservé en clair
async function hash(text) {
  if (!window.crypto?.subtle) {
    throw new Error('Ouvrez le site via http://localhost ou HTTPS.');
  }
  const buffer = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function passwordMatches(user, password) {
  return user.passwordHash ? user.passwordHash === await hash(password) : user.password === password;
}

// On ne garde jamais le mot de passe dans la session
function startSession(user) {
  const { password, passwordHash, ...safeUser } = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export async function login(email, password) {
  const user = allUsers().find((u) => u.email === email.trim().toLowerCase());
  if (!user || !(await passwordMatches(user, password))) {
    throw new Error('Email ou mot de passe incorrect.');
  }
  if (user.actif === false) {
    throw new Error("Ce compte est désactivé. Contactez l'administration.");
  }
  return startSession(user);
}

export async function updateProfile(id, data) {
  const email = data.email.trim().toLowerCase();
  if (allUsers().some((u) => u.id !== id && u.email === email)) {
    throw new Error('Cette adresse email est déjà utilisée.');
  }
  // Un livreur choisit lui-même sa ville d'intervention (une seule, obligatoire)
  const current = allUsers().find((u) => u.id === id);
  if (current?.role === ROLES.LIVREUR && !data.ville) throw new Error("Choisissez votre ville d'intervention.");
  saveChanges(id, { ...data, ...(current?.role === ROLES.LIVREUR && { villes: undefined }), email });
  return startSession(allUsers().find((u) => u.id === id));
}

export async function changePassword(id, current, next) {
  const user = allUsers().find((u) => u.id === id);
  if (!(await passwordMatches(user, current))) {
    throw new Error('Mot de passe actuel incorrect.');
  }
  saveChanges(id, { passwordHash: await hash(next) });
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

// --- Gestion des comptes par l'administrateur ---
// Liste publique : jamais de mot de passe.
const publicUser = ({ password, passwordHash, ...rest }) => rest;

export const listUsers = () => allUsers().map(publicUser);

export async function createUser(data) {
  const email = data.email.trim().toLowerCase();
  if (allUsers().some((u) => u.email === email)) {
    throw new Error('Cette adresse email est déjà utilisée.');
  }
  const id = Math.max(0, ...allUsers().map((u) => u.id)) + 1;
  const { password, ...profile } = data;
  const user = { ...profile, id, email, actif: true, dateCreation: new Date().toISOString(), passwordHash: await hash(password) };
  localStorage.setItem(ADDED_KEY, JSON.stringify([...readAdded(), user]));
  return publicUser(user);
}

export async function updateUser(id, data) {
  const email = data.email.trim().toLowerCase();
  if (allUsers().some((u) => u.id !== id && u.email === email)) {
    throw new Error('Cette adresse email est déjà utilisée.');
  }
  const { password, ...profile } = data;
  saveChanges(id, { ...profile, email, ...(password && { passwordHash: await hash(password) }) });
  return publicUser(allUsers().find((u) => u.id === id));
}

// Inscription libre : seuls les rôles client et livreur sont autorisés (jamais admin).
export async function register(data) {
  if (![ROLES.CLIENT, ROLES.LIVREUR].includes(data.role)) {
    throw new Error('Type de compte invalide.');
  }
  if (data.role === ROLES.LIVREUR) {
    throw new Error('Les comptes livreurs doivent être créés par l’administration.');
  }
  return createUser(data);
}

export function setUserActive(id, actif) {
  saveChanges(id, { actif });
  return publicUser(allUsers().find((u) => u.id === id));
}
