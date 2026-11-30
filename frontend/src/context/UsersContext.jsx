import { createContext, useState } from 'react';
import * as authService from '../services/authService.js';
import { ROLES } from '../utils/roles.js';

export const UsersContext = createContext(null);

// Comptes clients et livreurs, gérés par l'administrateur
export function UsersProvider({ children }) {
  const [users, setUsers] = useState(() => authService.listUsers());
  const refresh = () => setUsers(authService.listUsers());

  async function addUser(data) {
    const user = await authService.createUser(data);
    refresh();
    return user;
  }
  async function editUser(id, data) {
    const user = await authService.updateUser(id, data);
    refresh();
    return user;
  }
  // Inscription libre (client ou livreur)
  async function register(data) {
    const user = await authService.register(data);
    refresh();
    return user;
  }
  function setActive(id, actif) {
    const user = authService.setUserActive(id, actif);
    refresh();
    return user;
  }

  const value = {
    users,
    clients: users.filter((u) => u.role === ROLES.CLIENT),
    livreurs: users.filter((u) => u.role === ROLES.LIVREUR),
    getUser: (id) => users.find((u) => u.id === id),
    addUser, editUser, setActive, register, refresh,
  };
  return <UsersContext.Provider value={value}>{children}</UsersContext.Provider>;
}
