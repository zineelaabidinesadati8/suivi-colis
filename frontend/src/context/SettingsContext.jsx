import { createContext, useEffect, useState } from 'react';

export const SettingsContext = createContext(null);
const KEY = 'swifttrack_parametres_v1';

export const PARAMETRES_PAR_DEFAUT = {
  nomPlateforme: 'Livrego',
  parPage: 10, // lignes par page dans les tableaux de l'administration
};

function load() {
  try {
    // Paramètres déjà enregistrés : l'ancien nom par défaut est remplacé, l'ancien réglage des statuts est ignoré
    const { statutsInactifs, ...saved } = JSON.parse(localStorage.getItem(KEY)) ?? {};
    if (saved.nomPlateforme === 'SwiftTrack') delete saved.nomPlateforme;
    return { ...PARAMETRES_PAR_DEFAUT, ...saved };
  } catch {
    return PARAMETRES_PAR_DEFAUT;
  }
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(load);

  useEffect(() => {
    document.title = settings.nomPlateforme;
  }, [settings.nomPlateforme]);

  function saveSettings(change) {
    const next = { ...settings, ...change };
    localStorage.setItem(KEY, JSON.stringify(next));
    setSettings(next);
  }

  return <SettingsContext.Provider value={{ settings, saveSettings }}>{children}</SettingsContext.Provider>;
}
