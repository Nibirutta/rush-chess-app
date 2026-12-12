import { faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { PlayerProfile } from '../../auth';

interface GamePlayerProfileProps {
  profile: PlayerProfile | undefined;
}

export function GamePlayerProfile({ profile }: GamePlayerProfileProps) {
  return (
    <section className="game-player-card" aria-label="Perfil do jogador">
      <div
        className="game-player-rank"
        role="img"
        aria-label="Brasão de rank em breve"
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
