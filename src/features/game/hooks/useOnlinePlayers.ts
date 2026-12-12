import { useEffect, useState } from 'react';
import { useLobbySocket, type OnlinePlayer } from '../../lobby';

export function useOnlinePlayers(currentPlayerId: string | undefined) {
  const { socket, status: lobbyStatus } = useLobbySocket();
  const [playersState, setPlayersState] = useState<{
    socket: typeof socket;
    players: OnlinePlayer[];
  }>({ socket: null, players: [] });

  const onlinePlayers =
    playersState.socket === socket ? playersState.players : [];
  const currentPlayerStatus = onlinePlayers.find(
    (player) => player.playerID === currentPlayerId,
  )?.status;

  useEffect(() => {
    if (!socket) {
      return;
    }

    const unsubscribeOnlinePlayers = socket.onOnlinePlayers((players) =>
      setPlayersState({ socket, players }),
    );
    const unsubscribePlayerUpdates = socket.onPlayerUpdate(
      ({ playerID, status }) => {
        setPlayersState((current) => {
          if (current.socket !== socket) {
            return current;
          }

          return {
            socket,
            players: current.players.map((player) =>
              player.playerID === playerID ? { ...player, status } : player,
            ),
          };
        });
      },
    );

    return () => {
      unsubscribeOnlinePlayers();
      unsubscribePlayerUpdates();
    };
  }, [socket]);

  const handleChallenge = (player: OnlinePlayer) => {
    if (
      player.playerID !== currentPlayerId &&
      player.status === 'READY' &&
      lobbyStatus === 'connected'
    ) {
      socket?.sendInvite(player.playerID);
    }
  };

  const togglePlayerStatus = () => {
    if (
      !socket ||
      lobbyStatus !== 'connected' ||
      (currentPlayerStatus !== 'READY' && currentPlayerStatus !== 'NOT_READY')
    ) {
      return;
    }

    socket.setPlayerStatus(currentPlayerStatus !== 'READY');
  };

  return {
    onlinePlayers,
    lobbyStatus,
    currentPlayerStatus,
    handleChallenge,
    togglePlayerStatus,
  };
}
