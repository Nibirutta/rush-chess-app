import challengeIcon from '../../../assets/crossed-swords.png';
import type {
  LobbySocketStatus,
  OnlinePlayer,
  PlayerStatus,
} from '../../lobby';

const playerStatusLabels: Record<PlayerStatus, string> = {
  READY: 'Pronto',
  NOT_READY: 'Não está pronto',
  AWAITING: 'Aguardando',
  ON_BATTLE: 'Em partida',
};

interface GameOnlinePlayersProps {
  onlinePlayers: OnlinePlayer[];
  currentPlayerId: string | undefined;
  lobbyStatus: LobbySocketStatus;
  onChallenge: (player: OnlinePlayer) => void;
}

export function GameOnlinePlayers({
  onlinePlayers,
  currentPlayerId,
  lobbyStatus,
  onChallenge,
}: GameOnlinePlayersProps) {
  return (
    <>
      <h2 className="game-online-title">Jogadores Online</h2>
      {onlinePlayers.length === 0 ? (
        <p className="game-online-empty">Nenhum jogador online no momento.</p>
      ) : (
        <ul className="game-online-players" aria-label="Jogadores conectados">
          {onlinePlayers.map((player) => (
            <li className="game-online-player" key={player.playerID}>
              <span
                className="game-online-player-status"
                data-status={player.status}
                role="img"
                aria-label={`Status: ${playerStatusLabels[player.status]}`}
              />
              <span className="game-online-player-name">{player.nickname}</span>
              <button
                className="game-online-challenge"
                type="button"
                disabled={
                  player.playerID === currentPlayerId ||
                  player.status !== 'READY' ||
                  lobbyStatus !== 'connected'
                }
                onClick={() => onChallenge(player)}
                aria-label="Desafiar jogador"
              >
                <img src={challengeIcon} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
