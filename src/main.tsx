import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './features/auth';
import { LobbySocketProvider } from './features/lobby';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <LobbySocketProvider>
        <App />
      </LobbySocketProvider>
    </AuthProvider>
  </StrictMode>,
);
