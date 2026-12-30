import { createContext, useContext } from 'react';
import type { MatchSocketAdapter } from './services/matchSocket';

export type MatchSocketStatus =
  'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';

export interface MatchSocketContextValue {
  socket: MatchSocketAdapter | null;
  matchID: string | null;
  status: MatchSocketStatus;
  error?: Error;
}

export const MatchSocketContext = createContext<
  MatchSocketContextValue | undefined
>(undefined);

export const useMatchSocket = (): MatchSocketContextValue => {
  const context = useContext(MatchSocketContext);

  if (context === undefined) {
    throw new Error(
      'useMatchSocket deve ser usado dentro de um MatchSocketProvider.',
    );
  }

  return context;
};
