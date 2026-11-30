import { createContext, useState } from 'react';
import { TARIFS_PAR_DEFAUT, setActiveTarifs } from '../utils/pricing.js';

export const TarifsContext = createContext(null);
const KEY = 'swifttrack_tarifs_v1';

function load() {
  try {
    // Les anciennes zones, villes et frais additionnels enregistrés sont ignorés
    const { zones, villes, frais, ...saved } = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return { ...TARIFS_PAR_DEFAUT, ...saved };
  } catch {
    return TARIFS_PAR_DEFAUT;
  }
}

export function TarifsProvider({ children }) {
  const [tarifs, setTarifs] = useState(() => {
    const initial = load();
    setActiveTarifs(initial); // computePrice() utilise toujours la configuration enregistrée
    return initial;
  });

  function saveTarifs(next) {
    setActiveTarifs(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    setTarifs(next);
  }

  return <TarifsContext.Provider value={{ tarifs, saveTarifs }}>{children}</TarifsContext.Provider>;
}
