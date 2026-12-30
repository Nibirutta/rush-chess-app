import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './features/auth';
import { LobbySocketProvider } from './features/lobby';
import { MatchSocketProvider } from './features/match';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <LobbySocketProvider>
        <MatchSocketProvider>
          <App />
        </MatchSocketProvider>
      </LobbySocketProvider>
    </AuthProvider>
  </StrictMode>,
);
