import { useState } from 'react';
import {
  faChevronUp,
  faFlag,
  faGear,
  faHandshake,
  faRightFromBracket,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAuth } from '../../auth';
import { SiteFooter } from '../../../components/layout/SiteFooter';
import { SiteHeader } from '../../../components/layout/SiteHeader';

export function GameScreen() {
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const { profile, signOut } = useAuth();

  return (
    <div className="app-shell">
      <SiteHeader />
      <div className="game-screen-content">
        <main className="game-layout">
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
        </main>
        <div
          id="game-menu-panel"
          className={`game-menu${isMenuExpanded ? ' is-expanded' : ''}`}
          onClick={() => setIsMenuExpanded((expanded) => !expanded)}
        >
          <button
            className="game-menu-toggle"
            type="button"
            aria-label={isMenuExpanded ? 'Recolher menu' : 'Expandir menu'}
            aria-expanded={isMenuExpanded}
            aria-controls="game-menu-panel"
          >
            <FontAwesomeIcon
              className={`game-menu-icon${isMenuExpanded ? ' is-expanded' : ''}`}
              icon={faChevronUp}
              aria-hidden="true"
            />
          </button>
          <div className="game-menu-actions">
            <button className="game-menu-action" type="button" disabled>
              <FontAwesomeIcon icon={faGear} aria-hidden="true" />
              <span>Configurações</span>
            </button>
            <button className="game-menu-action" type="button" disabled>
              <FontAwesomeIcon icon={faHandshake} aria-hidden="true" />
              <span>Pedir empate</span>
            </button>
            <button className="game-menu-action" type="button" disabled>
              <FontAwesomeIcon icon={faFlag} aria-hidden="true" />
              <span>Desistir</span>
            </button>
            <button
              className="game-menu-action"
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                void signOut();
              }}
            >
              <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
