import { BarChart3, ClipboardList, Headphones, History, Home, MapPin, Package, PlusCircle, Route, Settings, Tag, Truck, User, Users } from 'lucide-react';
import { ROLES } from '../utils/roles.js';

// Menu de chaque rôle. hideOnBottom : visible seulement dans le menu latéral sur mobile
export const NAVIGATION = {
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', label: 'Accueil', icon: Home },
    { to: '/admin/colis', label: 'Colis', icon: Package, prefix: true, exclude: ['/admin/colis/nouveau'] },
    { to: '/admin/colis/nouveau', label: 'Nouveau', icon: PlusCircle },
    { to: '/admin/livreurs', label: 'Livreurs', icon: Truck, prefix: true },
    { to: '/admin/clients', label: 'Clients', icon: Users, prefix: true, hideOnBottom: true },
    { to: '/admin/tarifs', label: 'Tarifs', icon: Tag, hideOnBottom: true },
    { to: '/admin/rapports', label: 'Rapports', icon: BarChart3, hideOnBottom: true },
    { to: '/admin/assistance', label: 'Assistance', icon: Headphones, hideOnBottom: true },
    { to: '/admin/journal', label: 'Journal', icon: ClipboardList, hideOnBottom: true },
    { to: '/admin/parametres', label: 'Paramètres', icon: Settings, hideOnBottom: true },
  ],
  [ROLES.CLIENT]: [
    { to: '/', label: 'Accueil', icon: Home },
    { to: '/suivi', label: 'Suivi des colis', icon: MapPin },
    { to: '/nouvelle-livraison', label: 'Ajouter un colis', icon: PlusCircle },
    { to: '/historique', label: 'Historique', icon: History },
    { to: '/compte', label: 'Mon compte', icon: User, hideOnBottom: true },
    { to: '/support', label: 'Assistance', icon: Headphones, hideOnBottom: true },
  ],
  [ROLES.LIVREUR]: [
    { to: '/livreur/dashboard', label: 'Accueil', icon: Home },
    { to: '/livreur/colis', label: 'Mes colis', icon: Package },
    { to: '/livreur/tournees', label: 'Mes tournées', icon: Route },
    { to: '/livreur/historique', label: 'Historique', icon: History },
    { to: '/livreur/compte', label: 'Mon compte', icon: User, hideOnBottom: true },
    { to: '/livreur/assistance', label: 'Assistance', icon: Headphones, hideOnBottom: true },
  ],
};

// Lien actif : exact par défaut ; « prefix » inclut les sous-pages (fiche, modification)
export function isItemActive(item, pathname) {
  if (item.exclude?.some((x) => pathname.startsWith(x))) return false;
  return item.prefix ? pathname === item.to || pathname.startsWith(`${item.to}/`) : pathname === item.to;
}
