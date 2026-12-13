import { faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { PlayerProfile } from '../../auth';
import type { PlayerStatus } from '../../lobby';

const playerStatusLabels: Record<PlayerStatus, string> = {
  READY: 'Pronto',
  NOT_READY: 'Não está pronto',
  AWAITING: 'Aguardando',
  ON_BATTLE: 'Em partida',
};

interface GamePlayerProfileProps {
  profile: PlayerProfile | undefined;
  playerStatus: PlayerStatus | undefined;
}

export function GamePlayerProfile({
  profile,
  playerStatus,
}: GamePlayerProfileProps) {
  return (
    <section className="game-player-card" aria-label="Perfil do jogador">
      <div
        className="game-player-rank"
        data-status={playerStatus}
        role="img"
        aria-label={
          playerStatus
            ? `Brasão de rank em breve. Status: ${playerStatusLabels[playerStatus]}`
            : 'Brasão de rank em breve'
        }
      >
        <FontAwesomeIcon icon={faShieldHalved} aria-hidden="true" />
      </div>
      <div className="game-player-details">
        <h1 className="game-player-name">
          {profile?.nickname ?? profile?.username ?? 'Jogador'}
        </h1>
        <dl className="game-player-performance">
          <div className="game-player-stat">
            <dt>Vitórias</dt>
            <dd>—</dd>
          </div>
          <div className="game-player-stat">
            <dt>Empates</dt>
            <dd>—</dd>
          </div>
          <div className="game-player-stat">
            <dt>Derrotas</dt>
            <dd>—</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
