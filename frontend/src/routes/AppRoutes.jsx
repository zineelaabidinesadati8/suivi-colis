import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';
import Accueil from '../pages/client/Accueil.jsx';
import SuiviColis from '../pages/client/SuiviColis.jsx';
import DetailsColis from '../pages/client/DetailsColis.jsx';
import Historique from '../pages/client/Historique.jsx';
import MonCompte from '../pages/client/MonCompte.jsx';
import Assistance from '../pages/client/Assistance.jsx';
import NouvelleLivraison from '../pages/client/NouvelleLivraison.jsx';
import DashboardLivreur from '../pages/livreur/Dashboard.jsx';
import MesColisLivreur from '../pages/livreur/MesColis.jsx';
import DetailsColisLivreur from '../pages/livreur/DetailsColis.jsx';
import MesTournees from '../pages/livreur/MesTournees.jsx';
import HistoriqueLivreur from '../pages/livreur/Historique.jsx';
import AssistanceLivreur from '../pages/livreur/Assistance.jsx';
import DashboardAdmin from '../pages/admin/Dashboard.jsx';
import TousLesColis from '../pages/admin/TousLesColis.jsx';
import NouveauColis from '../pages/admin/NouveauColis.jsx';
import ModifierColis from '../pages/admin/ModifierColis.jsx';
import DetailsColisAdmin from '../pages/admin/DetailsColis.jsx';
import Livreurs from '../pages/admin/Livreurs.jsx';
import DetailsLivreur from '../pages/admin/DetailsLivreur.jsx';
import Clients from '../pages/admin/Clients.jsx';
import DetailsClient from '../pages/admin/DetailsClient.jsx';
import Tarifs from '../pages/admin/Tarifs.jsx';
import Rapports from '../pages/admin/Rapports.jsx';
import AssistanceAdmin from '../pages/admin/Assistance.jsx';
import Parametres from '../pages/admin/Parametres.jsx';
import Journal from '../pages/admin/Journal.jsx';
import { ROLES } from '../utils/roles.js';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/inscription" element={<Register />} />

      <Route element={<ProtectedRoute role={ROLES.CLIENT} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Accueil />} />
          <Route path="/suivi" element={<SuiviColis />} />
          <Route path="/colis/:id" element={<DetailsColis />} />
          <Route path="/historique" element={<Historique />} />
          <Route path="/compte" element={<MonCompte />} />
          <Route path="/support" element={<Assistance />} />
          <Route path="/mes-colis" element={<Navigate to="/suivi" replace />} />
          <Route path="/nouvelle-livraison" element={<NouvelleLivraison />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role={ROLES.LIVREUR} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/livreur/dashboard" element={<DashboardLivreur />} />
          <Route path="/livreur/colis" element={<MesColisLivreur />} />
          <Route path="/livreur/colis/:id" element={<DetailsColisLivreur />} />
          <Route path="/livreur/tournees" element={<MesTournees />} />
          <Route path="/livreur/historique" element={<HistoriqueLivreur />} />
          <Route path="/livreur/compte" element={<MonCompte />} />
          <Route path="/livreur/assistance" element={<AssistanceLivreur />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role={ROLES.ADMIN} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<DashboardAdmin />} />
          <Route path="/admin/colis" element={<TousLesColis />} />
          <Route path="/admin/colis/nouveau" element={<NouveauColis />} />
          <Route path="/admin/colis/:id" element={<DetailsColisAdmin />} />
          <Route path="/admin/colis/:id/modifier" element={<ModifierColis />} />
          <Route path="/admin/livreurs" element={<Livreurs />} />
          <Route path="/admin/livreurs/:id" element={<DetailsLivreur />} />
          <Route path="/admin/clients" element={<Clients />} />
          <Route path="/admin/clients/:id" element={<DetailsClient />} />
          <Route path="/admin/tarifs" element={<Tarifs />} />
          <Route path="/admin/rapports" element={<Rapports />} />
          <Route path="/admin/assistance" element={<AssistanceAdmin />} />
          <Route path="/admin/journal" element={<Journal />} />
          <Route path="/admin/parametres" element={<Parametres />} />
          <Route path="/admin/compte" element={<Navigate to="/admin/parametres" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
