import { createContext, useContext } from 'react';
import type { LobbySocketAdapter } from './services/lobbySocket';

export type LobbySocketStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

export interface LobbySocketContextValue {
  socket: LobbySocketAdapter | null;
  status: LobbySocketStatus;
  error?: Error;
}

export const LobbySocketContext = createContext<
  LobbySocketContextValue | undefined
>(undefined);

export const useLobbySocket = (): LobbySocketContextValue => {
  const context = useContext(LobbySocketContext);

  if (context === undefined) {
    throw new Error(
      'useLobbySocket deve ser usado dentro de um LobbySocketProvider.',
    );
  }

  return context;
};
