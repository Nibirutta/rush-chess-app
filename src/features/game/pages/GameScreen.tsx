import { useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  faChevronLeft,
  faChevronRight,
  faChevronUp,
  faFlag,
  faGear,
  faHandshake,
  faRightFromBracket,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAuth } from '../../auth';
import challengeIcon from '../../../assets/crossed-swords.png';
import {
  useLobbySocket,
  type OnlinePlayer,
  type PlayerStatus,
} from '../../lobby';
import { SiteFooter } from '../../../components/layout/SiteFooter';
import { SiteHeader } from '../../../components/layout/SiteHeader';

const gameCards = [
  { title: 'Tabuleiro', placeholder: 'Tabuleiro em breve' },
  { title: 'Chat', placeholder: 'Chat em breve' },
  { title: 'Pessoas online' },
];

const playerStatusLabels: Record<PlayerStatus, string> = {
  READY: 'Pronto',
  NOT_READY: 'Não está pronto',
  AWAITING: 'Aguardando',
  ON_BATTLE: 'Em partida',
};

export function GameScreen() {
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [onlinePlayersState, setOnlinePlayersState] = useState<{
    socket: ReturnType<typeof useLobbySocket>['socket'];
    players: OnlinePlayer[];
  }>({ socket: null, players: [] });
  const touchStartX = useRef<number | null>(null);
  const { profile, signOut } = useAuth();
  const { socket: lobbySocket, status: lobbyStatus } = useLobbySocket();
  const onlinePlayers =
    onlinePlayersState.socket === lobbySocket ? onlinePlayersState.players : [];

  useEffect(() => {
    if (!lobbySocket) {
      return;
    }

    const unsubscribeOnlinePlayers = lobbySocket.onOnlinePlayers((players) =>
      setOnlinePlayersState({ socket: lobbySocket, players }),
    );
    const unsubscribePlayerUpdates = lobbySocket.onPlayerUpdate(
      ({ playerID, status }) => {
        setOnlinePlayersState((current) => {
          if (current.socket !== lobbySocket) {
            return current;
          }

          return {
            socket: lobbySocket,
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
  }, [lobbySocket]);

  const changeCard = (direction: -1 | 1) => {
    setActiveCardIndex(
      (index) => (index + direction + gameCards.length) % gameCards.length,
    );
  };

  const handleChallenge = (player: OnlinePlayer) => {
    if (
      player.playerID !== profile?.id &&
      player.status === 'READY' &&
      lobbyStatus === 'connected'
    ) {
      lobbySocket?.sendInvite(player.playerID);
    }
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
          <section
            className="game-desktop-panels"
            aria-label="Tabuleiro, chat e pessoas online"
          >
            <div
              className="game-player-card game-desktop-board-card"
              role="group"
              aria-label="Tabuleiro"
            />
            <div
              className="game-player-card game-desktop-chat-card"
              role="group"
              aria-label="Chat e pessoas online"
            />
          </section>
          <section
            className="game-mobile-carousel"
            aria-label="Tabuleiro, chat e pessoas online"
          >
            <div
              className={`game-player-card game-carousel-card${activeCardIndex === 2 ? ' game-online-players-card' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${activeCardIndex + 1} de ${gameCards.length}: ${activeCard.title}`}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {activeCardIndex === 2 ? (
                <>
                  <h2 className="game-online-title">Jogadores Online</h2>
                  {onlinePlayers.length === 0 ? (
                    <p className="game-online-empty">
                      Nenhum jogador online no momento.
                    </p>
                  ) : (
                    <ul
                      className="game-online-players"
                      aria-label="Jogadores conectados"
                    >
                      {onlinePlayers.map((player) => (
                        <li
                          className="game-online-player"
                          key={player.playerID}
                        >
                          <span
                            className="game-online-player-status"
                            data-status={player.status}
                            role="img"
                            aria-label={`Status: ${playerStatusLabels[player.status]}`}
                          />
                          <span className="game-online-player-name">
                            {player.nickname}
                          </span>
                          <button
                            className="game-online-challenge"
                            type="button"
                            disabled={
                              player.playerID === profile?.id ||
                              player.status !== 'READY' ||
                              lobbyStatus !== 'connected'
                            }
                            onClick={() => handleChallenge(player)}
                            aria-label="Desafiar jogador"
                          >
                            <img src={challengeIcon} alt="" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <p className="game-carousel-placeholder">
                  {activeCard.placeholder}
                </p>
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
