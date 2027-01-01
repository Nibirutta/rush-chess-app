import { useEffect, useRef, useState } from 'react';
import {
  faChevronUp,
  faCirclePause,
  faCirclePlay,
  faFlag,
  faHandshake,
  faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { PlayerStatus } from '../../lobby';

const CHANGE_STATUS_COOLDOWN_MS = 1000;

interface GameMenuProps {
  onSignOut: () => Promise<void>;
  playerStatus: PlayerStatus | undefined;
  canTogglePlayerStatus: boolean;
  onTogglePlayerStatus: () => void;
  isMatchParticipant: boolean;
  onRequestSurrender: () => void;
}

export function GameMenu({
  onSignOut,
  playerStatus,
  canTogglePlayerStatus,
  onTogglePlayerStatus,
  isMatchParticipant,
  onRequestSurrender,
}: GameMenuProps) {
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const [isStatusChangeCoolingDown, setIsStatusChangeCoolingDown] =
    useState(false);
  const isStatusChangeCoolingDownRef = useRef(false);
  const cooldownTimeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (cooldownTimeoutRef.current !== null) {
        window.clearTimeout(cooldownTimeoutRef.current);
      }
    },
    [],
  );

  const canChangeStatus =
    canTogglePlayerStatus &&
    (playerStatus === 'READY' || playerStatus === 'NOT_READY');
  const statusLabel =
    playerStatus === 'READY'
      ? 'Ausentar'
      : playerStatus === 'NOT_READY'
        ? 'Retornar'
        : playerStatus === undefined
          ? 'Carregando'
          : 'Indisponível';

  const handleStatusChange = () => {
    if (!canChangeStatus || isStatusChangeCoolingDownRef.current) {
      return;
    }

    isStatusChangeCoolingDownRef.current = true;
    setIsStatusChangeCoolingDown(true);

    try {
      onTogglePlayerStatus();
    } catch (error) {
      isStatusChangeCoolingDownRef.current = false;
      setIsStatusChangeCoolingDown(false);
      throw error;
    }

    cooldownTimeoutRef.current = window.setTimeout(() => {
      isStatusChangeCoolingDownRef.current = false;
      cooldownTimeoutRef.current = null;
      setIsStatusChangeCoolingDown(false);
    }, CHANGE_STATUS_COOLDOWN_MS);
  };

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
        <button
          className="game-menu-action"
          type="button"
          disabled={!canChangeStatus || isStatusChangeCoolingDown}
          onClick={(event) => {
            event.stopPropagation();
            handleStatusChange();
          }}
          aria-label={statusLabel}
        >
          <FontAwesomeIcon
            icon={playerStatus === 'NOT_READY' ? faCirclePlay : faCirclePause}
            aria-hidden="true"
          />
          <span>{statusLabel}</span>
        </button>
        <button
          className="game-menu-action"
          type="button"
          disabled={!isMatchParticipant}
        >
          <FontAwesomeIcon icon={faHandshake} aria-hidden="true" />
          <span>Pedir empate</span>
        </button>
        <button
          className="game-menu-action"
          type="button"
          disabled={!isMatchParticipant}
          onClick={(event) => {
            event.stopPropagation();
            onRequestSurrender();
          }}
        >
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
