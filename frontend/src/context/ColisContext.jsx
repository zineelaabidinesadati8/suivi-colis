import { createContext, useEffect, useState } from 'react';
import { MOCK_COLIS } from '../data/mockColis.js';
import { computePrice, estimateDelivery } from '../utils/pricing.js';
import {
  LIVREUR_TRANSITIONS, STATUTS, STATUTS_A_MOTIF, STATUTS_NON_MODIFIABLES, STATUTS_SUPPRIMABLES, STATUTS_TERRAIN, isTermine,
} from '../utils/status.js';
import { logOperation } from '../services/journalService.js';
import { formatPrice } from '../utils/format.js';
import { dansSaVille, isOnTournee, sortTournee } from '../utils/tournee.js';
import { ROLES } from '../utils/roles.js';
import { villesOf } from '../utils/cities.js';
import { notify } from '../components/common/Notifications.jsx';
import { useUsers } from '../hooks/useUsers.js';

export const ColisContext = createContext(null);
const KEY = 'swifttrack_colis_v4'; // nouvelle clé : nouvelles données de démonstration (plusieurs livreurs)

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? MOCK_COLIS;
  } catch {
    return MOCK_COLIS;
  }
}

export function ColisProvider({ children }) {
  const [colis, setColis] = useState(load);
  const { getUser } = useUsers(); // compte à jour du livreur (sa ville peut être modifiée par l'administrateur)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(colis));
  }, [colis]);

  function addColis(data, auteur) {
    const date = new Date().toISOString();
    const prix = computePrice(data.poids, data.villeDepart, data.ville);
    const nouveau = {
      ...data,
      numero: `LG-${Date.now().toString().slice(-7)}-MA`,
      statut: 'En attente',
      livreurId: null,
      date,
      prix: prix.total,
      dateEstimee: estimateDelivery(date, prix.delaiJours),
      historique: [{ statut: 'En attente', date, par: auteur }],
    };
    setColis((list) => [nouveau, ...list]);
    logOperation({ par: auteur, entite: 'Colis', action: 'Création', cible: nouveau.numero, detail: `${nouveau.villeDepart} → ${nouveau.ville}, ${formatPrice(nouveau.prix)}` });
    return nouveau;
  }

  // --- Opérations réservées à l'administrateur ---
  // Les contrôles sont faits ici pour que toutes les pages passent par les mêmes règles.
  // (Côté navigateur seulement : l'API Laravel devra refaire ces vérifications.)
  const requireAdmin = (admin) => {
    if (admin?.role !== ROLES.ADMIN) throw new Error("Action réservée à l'administration.");
  };
  const findColis = (numero) => {
    const c = colis.find((x) => x.numero === numero);
    if (!c) throw new Error('Colis introuvable.');
    return c;
  };
  // Un colis ne peut être assigné qu'à un livreur qui intervient dans sa ville de destination
  const assertVilleLivreur = (livreur, c) => {
    const villes = villesOf(livreur);
    if (!villes.length) throw new Error(`${livreur.nom} n'a pas de ville d'intervention : définissez-la d'abord.`);
    if (!dansSaVille(villes, c)) {
      throw new Error(`Le colis ${c.numero ? `${c.numero} ` : ''}est destiné à ${c.ville} : ${livreur.nom} intervient uniquement à ${villes[0]}.`);
    }
  };
  const compteLivreur = (livreur) => {
    const compte = livreur && getUser(livreur.id);
    if (livreur && !compte) throw new Error('Livreur introuvable.');
    return compte ?? null;
  };
  const journal = (admin, action, cible, detail = '') =>
    logOperation({ par: admin.nom, parId: admin.id, entite: 'Colis', action, cible, detail });

  // Création par l'administrateur : un livreur peut être assigné tout de suite
  function addColisAdmin(data, admin, livreurChoisi = null) {
    requireAdmin(admin);
    const livreur = compteLivreur(livreurChoisi);
    if (livreur && livreur.actif === false) throw new Error('Ce livreur est désactivé.');
    if (livreur) assertVilleLivreur(livreur, data);
    const date = new Date().toISOString();
    const prix = computePrice(data.poids, data.villeDepart, data.ville);
    const historique = [{ statut: 'En attente', date, par: admin.nom, parId: admin.id }];
    if (livreur) {
      historique.push({ statut: 'Confirmé', date, par: admin.nom, parId: admin.id, detail: `Assigné à ${livreur.nom}` });
    }
    const nouveau = {
      ...data,
      numero: `LG-${Date.now().toString().slice(-7)}-MA`,
      statut: livreur ? 'Confirmé' : 'En attente',
      livreurId: livreur?.id ?? null,
      date,
      prix: prix.total,
      dateEstimee: estimateDelivery(date, prix.delaiJours),
      historique,
    };
    setColis((list) => [nouveau, ...list]);
    journal(admin, 'Création', nouveau.numero, `${nouveau.villeDepart} → ${nouveau.ville}, ${formatPrice(nouveau.prix)}${livreur ? `, assigné à ${livreur.nom}` : ''}`);
    return nouveau;
  }

  const CHAMPS = {
    expediteur: 'Expéditeur', telExpediteur: 'Tél. expéditeur', adresseDepart: 'Adresse de ramassage', villeDepart: 'Ville de départ',
    destinataire: 'Destinataire', telDestinataire: 'Tél. destinataire', adresse: 'Adresse de livraison', ville: 'Ville de destination',
    poids: 'Poids', fragile: 'Type', instructions: 'Informations', clientId: 'Client',
  };

  function updateColis(numero, changes, admin) {
    requireAdmin(admin);
    const cible = findColis(numero);
    if (STATUTS_NON_MODIFIABLES.includes(cible.statut)) {
      throw new Error(`Un colis « ${cible.statut} » ne peut plus être modifié.`);
    }
    const next = { ...cible, ...changes };
    // Changer la ville de destination d'un colis déjà assigné ne doit pas le sortir de la ville du livreur
    if (cible.livreurId && next.ville !== cible.ville) {
      const livreur = getUser(cible.livreurId);
      if (livreur) assertVilleLivreur(livreur, next);
    }
    const diffs = Object.keys(CHAMPS)
      .filter((k) => cible[k] !== next[k])
      .map((k) => {
        const show = (v) => (k === 'fragile' ? (v ? 'Fragile' : 'Non fragile') : k === 'poids' ? `${v} kg` : (v ?? '—') || '—');
        return k === 'clientId' ? 'Client modifié' : `${CHAMPS[k]} : ${show(cible[k])} → ${show(next[k])}`;
      });
    if (!diffs.length) return cible;

    const prix = computePrice(next.poids, next.villeDepart, next.ville);
    const updated = { ...next, prix: prix.total, dateEstimee: estimateDelivery(cible.date, prix.delaiJours) };
    if (prix.total !== cible.prix) diffs.push(`Prix : ${formatPrice(cible.prix)} → ${formatPrice(prix.total)}`);
    setColis((list) => list.map((c) => (c.numero === numero ? updated : c)));
    journal(admin, 'Modification', numero, diffs.join(' ; '));
    return updated;
  }

  function deleteColis(numero, admin) {
    requireAdmin(admin);
    const cible = findColis(numero);
    if (!STATUTS_SUPPRIMABLES.includes(cible.statut)) {
      throw new Error(`Un colis « ${cible.statut} » ne peut pas être supprimé : annulez-le ou corrigez son statut.`);
    }
    setColis((list) => list.filter((c) => c.numero !== numero));
    journal(admin, 'Suppression', numero, `Colis ${cible.statut} supprimé (${cible.expediteur} → ${cible.destinataire})`);
  }

  // Assigne (ou retire) le livreur de plusieurs colis. Un colis « En attente » devient « Confirmé ».
  function assignColis(numeros, livreurChoisi, admin) {
    requireAdmin(admin);
    const livreur = compteLivreur(livreurChoisi);
    if (livreur && livreur.actif === false) throw new Error('Ce livreur est désactivé.');
    const cibles = numeros.map(findColis);
    cibles.forEach((c) => {
      if (livreur) assertVilleLivreur(livreur, c);
      if (STATUTS_NON_MODIFIABLES.includes(c.statut) || c.statut === 'Échec de livraison') {
        throw new Error(`Le colis ${c.numero} (« ${c.statut} ») ne peut plus être assigné.`);
      }
      if (!livreur && STATUTS_TERRAIN.includes(c.statut)) {
        throw new Error(`Le colis ${c.numero} est déjà pris en charge : réassignez-le à un autre livreur.`);
      }
    });
    const date = new Date().toISOString();
    setColis((list) => list.map((c) => {
      if (!numeros.includes(c.numero)) return c;
      const confirme = livreur && c.statut === 'En attente';
      return {
        ...c,
        livreurId: livreur?.id ?? null,
        ...(confirme && {
          statut: 'Confirmé',
          historique: [...c.historique, { statut: 'Confirmé', date, par: admin.nom, parId: admin.id, detail: `Assigné à ${livreur.nom}` }],
        }),
      };
    }));
    cibles.forEach((c) => journal(admin, livreur ? 'Assignation' : 'Retrait du livreur', c.numero, livreur ? `Assigné à ${livreur.nom}` : 'Livreur retiré'));
  }

  // Correction ou changement de statut par l'administrateur : horodaté, avec le responsable
  function adminChangeStatus(numero, statut, admin, motif = '') {
    requireAdmin(admin);
    const cible = findColis(numero);
    if (!STATUTS.includes(statut)) throw new Error('Statut inconnu.');
    if (statut === cible.statut) throw new Error('Le colis a déjà ce statut.');
    if (STATUTS_TERRAIN.includes(statut) && !cible.livreurId) {
      throw new Error('Assignez d\'abord un livreur à ce colis.');
    }
    const motifRequis = isTermine(cible.statut) || STATUTS_A_MOTIF.includes(statut);
    if (motifRequis && motif.trim().length < 3) throw new Error('Un motif est obligatoire pour ce changement.');

    const date = new Date().toISOString();
    const evenement = { statut, date, par: admin.nom, parId: admin.id, ...(motif.trim() && { detail: `Motif : ${motif.trim()}` }) };
    setColis((list) => list.map((c) => (
      c.numero === numero && c.statut === cible.statut ? { ...c, statut, historique: [...c.historique, evenement] } : c
    )));
    journal(admin, 'Changement de statut', numero, `${cible.statut} → ${statut}${motif.trim() ? ` (${motif.trim()})` : ''}`);
    notify(`Colis ${numero} : statut modifié en « ${statut} »`);
  }

  // Changement de statut par un livreur.
  // Les contrôles sont faits ici pour que toute page passe par les mêmes règles.
  // (Côté navigateur seulement : l'API Laravel devra refaire ces vérifications.)
  function changeStatus(numero, statut, livreur, detail = '') {
    const cible = colis.find((c) => c.numero === numero);
    if (livreur?.role !== ROLES.LIVREUR || !cible || cible.livreurId !== livreur.id) {
      throw new Error("Ce colis ne vous est pas assigné.");
    }
    if (!dansSaVille(villesOf(getUser(livreur.id) ?? livreur), cible)) {
      throw new Error("Ce colis n'est pas destiné à votre ville d'intervention.");
    }
    const permis = (c) => LIVREUR_TRANSITIONS[c.statut]?.includes(statut);
    if (!permis(cible)) {
      throw new Error(`Passage de « ${cible.statut} » à « ${statut} » non autorisé.`);
    }

    const date = new Date().toISOString();
    const evenement = { statut, date, par: livreur.nom, parId: livreur.id, ...(detail && { detail }) };
    logOperation({ par: livreur.nom, parId: livreur.id, entite: 'Colis', action: 'Changement de statut', cible: numero, detail: `${cible.statut} → ${statut}${detail ? ` (${detail})` : ''}` });
    notify(`Colis ${numero} : statut changé en « ${statut} »`);
    setColis((list) => list.map((c) => (
      // Re-vérifié sur la liste à jour : un double clic ne crée pas deux étapes
      c.numero === numero && c.livreurId === livreur.id && permis(c)
        ? { ...c, statut, historique: [...c.historique, evenement] }
        : c
    )));
  }

  // Le livreur choisit l'ordre de ses arrêts (monter / descendre)
  function moveStop(numero, direction, livreur) {
    if (livreur?.role !== ROLES.LIVREUR) return;
    const villes = villesOf(getUser(livreur.id) ?? livreur);
    setColis((list) => {
      const arrets = sortTournee(list.filter((c) => c.livreurId === livreur.id && dansSaVille(villes, c) && isOnTournee(c)));
      const i = arrets.findIndex((c) => c.numero === numero);
      const j = i + direction;
      if (i < 0 || j < 0 || j >= arrets.length) return list;
      [arrets[i], arrets[j]] = [arrets[j], arrets[i]];
      const ordre = new Map(arrets.map((c, k) => [c.numero, k]));
      return list.map((c) => (ordre.has(c.numero) ? { ...c, ordre: ordre.get(c.numero) } : c));
    });
  }

  return (
    <ColisContext.Provider value={{ colis, addColis, addColisAdmin, updateColis, deleteColis, assignColis, adminChangeStatus, changeStatus, moveStop }}>
      {children}
    </ColisContext.Provider>
  );
}
