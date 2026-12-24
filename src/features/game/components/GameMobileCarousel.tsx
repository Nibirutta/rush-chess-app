import { useRef, useState, type TouchEvent } from 'react';
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { OnlinePlayer, LobbySocketStatus } from '../../lobby';
import { GameChat } from './GameChat';
import { GameOnlinePlayers } from './GameOnlinePlayers';

const gameCards = [
  { title: 'Tabuleiro', placeholder: 'Tabuleiro em breve' },
  { title: 'Chat', placeholder: 'Chat em breve' },
  { title: 'Pessoas online' },
];

interface GameMobileCarouselProps {
  onlinePlayers: OnlinePlayer[];
  currentPlayerId: string | undefined;
  lobbyStatus: LobbySocketStatus;
  onChallenge: (player: OnlinePlayer) => void;
  messages: string[];
  areMessagesLoading: boolean;
  messagesError: string | null;
}

export function GameMobileCarousel({
  onlinePlayers,
  currentPlayerId,
  lobbyStatus,
  onChallenge,
  messages,
  areMessagesLoading,
  messagesError,
}: GameMobileCarouselProps) {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const changeCard = (direction: -1 | 1) => {
    setActiveCardIndex(
      (index) => (index + direction + gameCards.length) % gameCards.length,
    );
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) {
      return;
    }

    const touchEndX = event.changedTouches[0]?.clientX;
    const distance = (touchEndX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(distance) >= 50) {
      changeCard(distance < 0 ? 1 : -1);
    }
  };

  const activeCard = gameCards[activeCardIndex];

  return (
    <section
      className="game-mobile-carousel"
      aria-label="Tabuleiro, chat e pessoas online"
    >
      <div
        className={`game-player-card game-carousel-card${activeCardIndex === 1 ? ' game-chat-card' : ''}${activeCardIndex === 2 ? ' game-online-players-card' : ''}`}
        role="group"
        aria-roledescription="slide"
        aria-label={`${activeCardIndex + 1} de ${gameCards.length}: ${activeCard.title}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {activeCardIndex === 1 ? (
          <GameChat
            messages={messages}
            isLoading={areMessagesLoading}
            error={messagesError}
          />
        ) : activeCardIndex === 2 ? (
          <GameOnlinePlayers
            onlinePlayers={onlinePlayers}
            currentPlayerId={currentPlayerId}
            lobbyStatus={lobbyStatus}
            onChallenge={onChallenge}
          />
        ) : (
          <p className="game-carousel-placeholder">{activeCard.placeholder}</p>
        )}
      </div>
      <div className="game-carousel-controls">
        <button
          className="game-carousel-button"
          type="button"
          aria-label="Card anterior"
          onClick={() => changeCard(-1)}
        >
          <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
        </button>
        <button
          className="game-carousel-button"
          type="button"
          aria-label="Próximo card"
          onClick={() => changeCard(1)}
        >
          <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
