import { useState } from 'react';
import {
  faChevronUp,
  faFlag,
  faGear,
  faHandshake,
  faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

interface GameMenuProps {
  onSignOut: () => Promise<void>;
}

export function GameMenu({ onSignOut }: GameMenuProps) {
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);

  return (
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
            void onSignOut();
          }}
        >
          <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
}
