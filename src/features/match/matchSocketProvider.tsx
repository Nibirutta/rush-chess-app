import { useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { useAuth } from '../auth';
import { useLobbySocket } from '../lobby';
import {
  createMatchSocket,
  type MatchSocketAdapter,
} from './services/matchSocket';
import {
  MatchSocketContext,
  type MatchSocketContextValue,
  type MatchSocketStatus,
} from './matchSocketContext';
import type { MatchRole } from './schemas/match.schemas';

const ACTIVE_MATCH_STORAGE_KEY = 'rush-chess:active-match-id';

export function MatchSocketProvider({ children }: PropsWithChildren) {
  const { status: authStatus, accessToken } = useAuth();
  const { socket: lobbySocket } = useLobbySocket();
  const [matchID, setMatchID] = useState<string | null>(() =>
    window.sessionStorage.getItem(ACTIVE_MATCH_STORAGE_KEY),
  );
  const [connection, setConnection] = useState<{
    accessToken: string;
    matchID: string;
    socket: MatchSocketAdapter;
    status: MatchSocketStatus;
    error?: Error;
  } | null>(null);
  const [matchRole, setMatchRole] = useState<{
    accessToken: string;
    matchID: string;
    role: MatchRole;
  } | null>(null);

  useEffect(() => {
    if (!lobbySocket) {
      return;
    }

    return lobbySocket.onInviteAccepted(({ matchID: acceptedMatchID }) => {
      window.sessionStorage.setItem(ACTIVE_MATCH_STORAGE_KEY, acceptedMatchID);
      setMatchID(acceptedMatchID);
    });
  }, [lobbySocket]);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !accessToken || !matchID) {
      return;
    }

    const matchSocket = createMatchSocket({
      accessToken,
      matchID,
      autoConnect: false,
    });
    const { socket: connectionSocket } = matchSocket;

    const handleConnect = () =>
      setConnection({
        accessToken,
        matchID,
        socket: matchSocket,
        status: 'connected',
      });
    const handleDisconnect = (reason: string) => {
      setConnection({
        accessToken,
        matchID,
        socket: matchSocket,
        status: 'disconnected',
        error: new Error(`Conexão com a partida encerrada: ${reason}`),
      });
    };
    const handleConnectError = (error: Error) => {
      setConnection({
        accessToken,
        matchID,
        socket: matchSocket,
        status: 'error',
        error,
      });
    };
    const clearActiveMatch = () => {
      if (window.sessionStorage.getItem(ACTIVE_MATCH_STORAGE_KEY) === matchID) {
        window.sessionStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY);
      }
      setMatchID((currentMatchID) =>
        currentMatchID === matchID ? null : currentMatchID,
      );
    };
    const unsubscribeFinishedMatch = matchSocket.onFinishedMatch(
      ({ matchID: finishedMatchID }) => {
        if (finishedMatchID === matchID) {
          clearActiveMatch();
        }
      },
    );
    const unsubscribeInvalidMatch =
      matchSocket.onInvalidMatch(clearActiveMatch);
    const unsubscribeLoadMatch = matchSocket.onLoadMatch(({ role }) => {
      setMatchRole({ accessToken, matchID, role });
    });

    connectionSocket.on('connect', handleConnect);
    connectionSocket.on('disconnect', handleDisconnect);
    connectionSocket.on('connect_error', handleConnectError);
    connectionSocket.connect();

    return () => {
      unsubscribeFinishedMatch();
      unsubscribeInvalidMatch();
      unsubscribeLoadMatch();
      connectionSocket.off('connect', handleConnect);
      connectionSocket.off('disconnect', handleDisconnect);
      connectionSocket.off('connect_error', handleConnectError);
      connectionSocket.disconnect();
    };
  }, [accessToken, authStatus, matchID]);

  const isAuthenticated = authStatus === 'authenticated' && !!accessToken;
  const activeConnection =
    isAuthenticated &&
    matchID &&
    connection?.accessToken === accessToken &&
    connection.matchID === matchID
      ? connection
      : null;
  const value: MatchSocketContextValue = useMemo(
    () => ({
      socket: activeConnection?.socket ?? null,
      matchID: isAuthenticated ? matchID : null,
      role:
        isAuthenticated &&
        matchRole?.accessToken === accessToken &&
        matchRole.matchID === matchID
          ? matchRole.role
          : null,
      status:
        !isAuthenticated || !matchID
          ? 'idle'
          : (activeConnection?.status ?? 'connecting'),
      error: activeConnection?.error,
    }),
    [accessToken, activeConnection, isAuthenticated, matchID, matchRole],
  );

  return (
    <MatchSocketContext.Provider value={value}>
      {children}
    </MatchSocketContext.Provider>
  );
}
