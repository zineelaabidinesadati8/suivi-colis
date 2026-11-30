export const formatPrice = (value) =>
  `${Number(value ?? 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DH`;

export const formatDate = (value) =>
  new Date(value).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const formatDay = (value) =>
  new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

export const formatShortDay = (value) =>
  new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });

export const formatPercent = (value) => `${Math.round(value)} %`;

// Durée en jours (ex. 1,5 j) ; « — » si inconnue
export const formatDays = (value) => (value == null ? '—' : `${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} j`);
