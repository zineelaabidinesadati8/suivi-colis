// DONNÉES FICTIVES : à remplacer par l'API Laravel.
import { computePrice, estimateDelivery } from '../utils/pricing.js';

// Livreurs de démonstration (mêmes id que dans services/authService.js).
// Chacun intervient dans UNE seule ville et a au moins 5 colis assignés, tous destinés à cette ville :
//  - Livreur Démo : Agadir
//  - Karim Livreur : Marrakech
//  - Sanae Livreur : Casablanca
const LIVREUR = { id: 2, nom: 'Livreur Démo' };
const KARIM = { id: 4, nom: 'Karim Livreur' };
const SANAE = { id: 5, nom: 'Sanae Livreur' };
const LIVREURS = { [LIVREUR.id]: LIVREUR, [KARIM.id]: KARIM, [SANAE.id]: SANAE };

const PARCOURS = ['En attente', 'Confirmé', 'Pris en charge', 'En transit', 'En cours de livraison', 'Livré'];

// Construit un historique cohérent jusqu'au statut actuel
function buildHistory(statut, date) {
  let etapes;
  if (statut === 'Échec de livraison') etapes = [...PARCOURS.slice(0, 5), statut];
  else if (statut === 'Retourné') etapes = [...PARCOURS.slice(0, 5), 'Échec de livraison', statut];
  else if (statut === 'En préparation') etapes = ['En attente', 'Confirmé', statut];
  else etapes = PARCOURS.slice(0, PARCOURS.indexOf(statut) + 1);

  return etapes.map((s, i) => ({
    statut: s,
    date: new Date(new Date(date).getTime() + i * 4 * 3600 * 1000).toISOString(),
    par: i === 0 ? 'Client' : 'Équipe Livrego',
  }));
}

// Pour un colis assigné : les étapes de terrain (à partir de la prise en charge)
// sont attribuées au livreur, avec leurs détails.
function attributeToLivreur(historique, destinataire, livreur) {
  let terrain = false;
  return historique.map((e) => {
    if (e.statut === 'Pris en charge') terrain = true;
    if (!terrain || e.statut === 'Retourné') return e;
    const detail = e.statut === 'Livré' ? `Remis à : ${destinataire} (Destinataire)`
      : e.statut === 'Échec de livraison' ? 'Motif : Destinataire absent'
      : undefined;
    return { ...e, par: livreur.nom, parId: livreur.id, ...(detail && { detail }) };
  });
}

function row(numero, statut, expediteur, villeDepart, destinataire, ville, poids, fragile, date, clientId = null, livreurId = null, extra = {}) {
  const prix = computePrice(poids, villeDepart, ville);
  const historique = buildHistory(statut, date);
  return {
    numero, statut, expediteur, villeDepart, destinataire, ville, poids, fragile, date, clientId, livreurId,
    adresseDepart: '12, avenue Mohammed V',
    adresse: '45, rue Al Massira',
    telExpediteur: '0600000001',
    telDestinataire: '0600000002',
    instructions: '',
    ...extra,
    prix: prix.total,
    dateEstimee: estimateDelivery(date, prix.delaiJours),
    historique: livreurId ? attributeToLivreur(historique, destinataire, LIVREURS[livreurId]) : historique,
  };
}

export const MOCK_COLIS = [
  row('LG-99420-MA', 'En transit', 'Client Démo', 'Casablanca', 'Youssef Amrani', 'Agadir', 2.4, false, '2026-11-28T08:30', 1, LIVREUR.id),
  row('LG-99419-MA', 'Livré', 'Client Démo', 'Casablanca', 'Salma Idrissi', 'Agadir', 1, true, '2026-11-25T09:15', 1, LIVREUR.id),
  row('LG-99418-MA', 'En attente', 'Atelier Artisan', 'Fès', 'Bricolage Atlas', 'Meknès', 18, false, '2026-11-28T10:05'),
  row('LG-99415-MA', 'Échec de livraison', 'Client Démo', 'Casablanca', 'Hamza Tazi', 'Agadir', 3.2, true, '2026-11-24T08:40', 1, LIVREUR.id),
  row('LG-99412-MA', 'Livré', 'Client Démo', 'Casablanca', 'Imane Berrada', 'Agadir', 0.8, false, '2026-11-23T09:12', 1, LIVREUR.id),
  row('LG-99409-MA', 'Livré', 'Tech Maroc', 'Rabat', 'Nadia Benali', 'Agadir', 4, false, '2026-11-22T11:20'),
  row('LG-99405-MA', 'En transit', 'Bio Santé', 'Tanger', 'Omar Fassi', 'Agadir', 6, true, '2026-11-27T15:45', null, LIVREUR.id),
  row('LG-99401-MA', 'Retourné', 'Client Démo', 'Casablanca', 'Karim Alaoui', 'Agadir', 2, false, '2026-11-20T10:00', 1, LIVREUR.id),
  row('LG-99398-MA', 'Livré', 'Maison Chic', 'Marrakech', 'Sara Lahlou', 'Safi', 1.5, true, '2026-11-21T13:30'),
  row('LG-99394-MA', 'En attente', 'Client Démo', 'Casablanca', 'Mehdi Chraibi', 'Kénitra', 3, false, '2026-11-28T17:05', 1),

  // Colis assignés au livreur de démonstration, à traiter
  row('LG-99436-MA', 'Confirmé', 'Client Démo', 'Casablanca', 'Rachid Benjelloun', 'Agadir', 2, true, '2026-11-29T07:50', 1, LIVREUR.id,
    { adresseDepart: '8, rue des Orangers', adresse: '21, boulevard Hassan II', telDestinataire: '0661000436', instructions: 'Colis fragile : verre.' }),
  row('LG-99435-MA', 'En préparation', 'Tech Maroc', 'Rabat', 'Asmae Kettani', 'Agadir', 1.2, false, '2026-11-29T07:10', null, LIVREUR.id,
    { adresseDepart: '3, avenue Allal Ben Abdellah', adresse: '17, rue Tarik Ibn Ziad', telDestinataire: '0662000435' }),
  row('LG-99432-MA', 'Pris en charge', 'Maison Chic', 'Marrakech', 'Leila Cherkaoui', 'Agadir', 0.9, true, '2026-11-28T16:20', null, LIVREUR.id,
    { adresse: '5, derb Sidi Ahmed, Guéliz', telDestinataire: '0663000432', instructions: 'Appeler avant de passer.' }),
  row('LG-99430-MA', 'En cours de livraison', 'Bio Santé', 'Tanger', 'Zineb El Idrissi', 'Agadir', 3.5, false, '2026-11-28T09:00', null, LIVREUR.id,
    { adresse: '14, avenue Mohammed V', telDestinataire: '0664000430' }),

  // Livreur Démo : colis supplémentaires pour Agadir
  row('LG-99440-MA', 'Pris en charge', 'Atelier Artisan', 'Fès', 'Hind Ouazzani', 'Agadir', 2.5, false, '2026-11-29T09:20', null, LIVREUR.id,
    { adresse: '27, rue de la Liberté, Guéliz', telDestinataire: '0665000440' }),
  row('LG-99441-MA', 'Confirmé', 'Maison Chic', 'Casablanca', 'Yassine Bennani', 'Agadir', 1.4, true, '2026-11-29T10:10', null, LIVREUR.id,
    { adresse: '9, avenue Mohammed VI, Hivernage', telDestinataire: '0665000441', instructions: 'Colis fragile.' }),

  // Karim Livreur (Marrakech)
  row('LG-99442-MA', 'En cours de livraison', 'Tech Maroc', 'Rabat', 'Amal Haddad', 'Marrakech', 3, false, '2026-11-28T11:00', null, KARIM.id,
    { adresse: '33, rue Yougoslavie', telDestinataire: '0666000442' }),
  row('LG-99443-MA', 'Confirmé', 'Bio Santé', 'Tanger', 'Driss Lamrani', 'Marrakech', 5, true, '2026-11-29T08:15', null, KARIM.id,
    { adresse: '12, boulevard de la Corniche', telDestinataire: '0666000443', instructions: 'Appeler avant de passer.' }),
  row('LG-99444-MA', 'En transit', 'Atelier Artisan', 'Fès', 'Meryem Sebti', 'Marrakech', 8, false, '2026-11-28T13:40', null, KARIM.id,
    { adresse: '4, rue Lalla Aicha', telDestinataire: '0666000444' }),
  row('LG-99445-MA', 'Livré', 'Maison Chic', 'Marrakech', 'Anas Rhazi', 'Marrakech', 1.2, false, '2026-11-26T09:00', null, KARIM.id,
    { adresse: '18, avenue Hassan II', telDestinataire: '0666000445' }),
  row('LG-99446-MA', 'Pris en charge', 'Client Démo', 'Casablanca', 'Soukaina Tahiri', 'Marrakech', 2.2, false, '2026-11-29T07:30', 1, KARIM.id,
    { adresse: '51, rue Ibn Tofail, Guéliz', telDestinataire: '0666000446' }),
  row('LG-99447-MA', 'Échec de livraison', 'Tech Maroc', 'Rabat', 'Bilal Naciri', 'Marrakech', 0.7, false, '2026-11-25T14:00', null, KARIM.id,
    { adresse: '7, rue Moulay Ismail', telDestinataire: '0666000447' }),

  // Sanae Livreur (Casablanca)
  row('LG-99448-MA', 'En cours de livraison', 'Bio Santé', 'Tanger', 'Fatima Zahra Lahbabi', 'Casablanca', 1.8, false, '2026-11-28T10:30', null, SANAE.id,
    { adresse: '22, boulevard Zerktouni', telDestinataire: '0667000448' }),
  row('LG-99449-MA', 'Confirmé', 'Maison Chic', 'Marrakech', 'Othmane Berrada', 'Casablanca', 4, true, '2026-11-29T08:45', null, SANAE.id,
    { adresse: '15, avenue Fal Ould Oumeir, Agdal', telDestinataire: '0667000449', instructions: 'Colis fragile : céramique.' }),
  row('LG-99450-MA', 'En transit', 'Atelier Artisan', 'Fès', 'Khadija Mernissi', 'Casablanca', 6.5, false, '2026-11-28T15:10', null, SANAE.id,
    { adresse: '3, rue Bab Lamrissa', telDestinataire: '0667000450' }),
  row('LG-99451-MA', 'Livré', 'Client Démo', 'Agadir', 'Reda Skalli', 'Casablanca', 2, false, '2026-11-24T10:30', 1, SANAE.id,
    { adresse: '40, rue Allal Ben Abdellah', telDestinataire: '0667000451' }),
  row('LG-99452-MA', 'Pris en charge', 'Tech Maroc', 'Rabat', 'Ghita Alami', 'Casablanca', 1, false, '2026-11-29T09:05', null, SANAE.id,
    { adresse: '8, rue Abou Bakr Seddik, Maarif', telDestinataire: '0667000452' }),
  row('LG-99453-MA', 'Livré', 'Bio Santé', 'Tanger', 'Zakaria El Fassi', 'Casablanca', 3.1, false, '2026-11-23T16:10', null, SANAE.id,
    { adresse: '26, rue Oued Fès, Agdal', telDestinataire: '0667000453' }),
];
