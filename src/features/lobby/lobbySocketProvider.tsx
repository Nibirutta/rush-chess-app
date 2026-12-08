import {
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useAuth } from '../auth';
import {
  createLobbySocket,
  type LobbySocketAdapter,
} from './services/lobbySocket';
import {
  LobbySocketContext,
  type LobbySocketContextValue,
  type LobbySocketStatus,
} from './lobbySocketContext';

export function LobbySocketProvider({ children }: PropsWithChildren) {
  const { status: authStatus, accessToken } = useAuth();
  const [connection, setConnection] = useState<{
    accessToken: string;
    socket: LobbySocketAdapter;
    status: LobbySocketStatus;
    error?: Error;
  } | null>(null);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !accessToken) {
      return;
    }

    const lobbySocket = createLobbySocket({
      accessToken,
      autoConnect: false,
    });
    const { socket: connectionSocket } = lobbySocket;

    const handleConnect = () =>
      setConnection({
        accessToken,
        socket: lobbySocket,
        status: 'connected',
      });
    const handleDisconnect = (reason: string) => {
      setConnection({
        accessToken,
        socket: lobbySocket,
        status: 'disconnected',
        error: new Error(`Conexão com o lobby encerrada: ${reason}`),
      });
    };
    const handleConnectError = (error: Error) => {
      setConnection({
        accessToken,
        socket: lobbySocket,
        status: 'error',
        error,
      });
    };

    connectionSocket.on('connect', handleConnect);
    connectionSocket.on('disconnect', handleDisconnect);
    connectionSocket.on('connect_error', handleConnectError);
    connectionSocket.connect();

    return () => {
      connectionSocket.off('connect', handleConnect);
      connectionSocket.off('disconnect', handleDisconnect);
      connectionSocket.off('connect_error', handleConnectError);
      connectionSocket.disconnect();
    };
  }, [accessToken, authStatus]);

  const isAuthenticated = authStatus === 'authenticated' && !!accessToken;
  const activeConnection =
    isAuthenticated && connection?.accessToken === accessToken
      ? connection
      : null;
  const value: LobbySocketContextValue = useMemo(
    () => ({
      socket: activeConnection?.socket ?? null,
      status: !isAuthenticated
        ? 'idle'
        : (activeConnection?.status ?? 'connecting'),
      error: activeConnection?.error,
    }),
    [activeConnection, isAuthenticated],
  );

  return (
    <LobbySocketContext.Provider value={value}>
      {children}
    </LobbySocketContext.Provider>
  );
}
