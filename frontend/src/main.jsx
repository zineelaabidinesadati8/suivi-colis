import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/theme.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ColisProvider } from './context/ColisContext.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { TarifsProvider } from './context/TarifsContext.jsx';
import { UsersProvider } from './context/UsersContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SettingsProvider>
        <TarifsProvider>
          <AuthProvider>
            <UsersProvider>
              <ColisProvider>
                <App />
              </ColisProvider>
            </UsersProvider>
          </AuthProvider>
        </TarifsProvider>
      </SettingsProvider>
    </BrowserRouter>
  </StrictMode>
);
