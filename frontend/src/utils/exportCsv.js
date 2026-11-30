// Export CSV (lisible par Excel) généré dans le navigateur
function cell(value) {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`; // évite l'exécution de formules dans Excel
  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(list) {
  const header = ['N° de suivi', 'Statut', 'Type', 'Expéditeur', 'Destinataire', 'Ville', 'Poids (kg)', 'Prix (MAD)', 'Date'];
  const rows = list.map((c) => [c.numero, c.statut, c.fragile ? 'Fragile' : 'Non fragile', c.expediteur, c.destinataire, c.ville, c.poids, c.prix, c.date]);
  return [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n');
}

function save(text, filename) {
  const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadCsv(list) {
  save(toCsv(list), 'colis.csv');
}

// Export générique (rapports de l'administration) : en-têtes + lignes de valeurs
export function downloadTable(filename, header, rows) {
  save([header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n'), filename);
}
