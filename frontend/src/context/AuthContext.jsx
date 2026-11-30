import { createContext, useState } from 'react';
import * as authService from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // L'utilisateur est relu au démarrage : la session survit à l'actualisation
  const [user, setUser] = useState(() => authService.getCurrentUser());

  async function login(email, password) {
    const loggedUser = await authService.login(email, password);
    setUser(loggedUser);
    return loggedUser;
  }

  function logout() {
    authService.logout();
    setUser(null);
  }

  async function updateProfile(data) {
    setUser(await authService.updateProfile(user.id, data));
  }

  const changePassword = (current, next) => authService.changePassword(user.id, current, next);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}
