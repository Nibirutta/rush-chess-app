import { useAuth } from '../../auth';
import { useMatchSocket } from '../../match';
import { SiteFooter } from '../../../components/layout/SiteFooter';
import { SiteHeader } from '../../../components/layout/SiteHeader';
import { GameDesktopPanels } from '../components/GameDesktopPanels';
import { GameInviteDialog } from '../components/GameInviteDialog';
import { GameMenu } from '../components/GameMenu';
import { GameMobileCarousel } from '../components/GameMobileCarousel';
import { GamePlayerProfile } from '../components/GamePlayerProfile';
import { useLobbyMessages } from '../hooks/useLobbyMessages';
import { useOnlinePlayers } from '../hooks/useOnlinePlayers';

export function GameScreen() {
  const { profile, signOut } = useAuth();
  const { role: matchRole, socket: matchSocket } = useMatchSocket();
  const {
    messages,
    isLoading: areMessagesLoading,
    error: messagesError,
  } = useLobbyMessages();
  const {
    onlinePlayers,
    lobbyStatus,
    currentPlayerStatus,
    handleChallenge,
    togglePlayerStatus,
  } = useOnlinePlayers(profile?.id);

  return (
    <div className="app-shell">
      <SiteHeader />
      <div className="game-screen-content">
        <main className="game-layout">
          <GamePlayerProfile
            profile={profile}
            playerStatus={currentPlayerStatus}
          />
          <GameDesktopPanels />
          <GameMobileCarousel
            onlinePlayers={onlinePlayers}
            currentPlayerId={profile?.id}
            lobbyStatus={lobbyStatus}
            onChallenge={handleChallenge}
            messages={messages}
            areMessagesLoading={areMessagesLoading}
            messagesError={messagesError}
          />
        </main>
        <GameMenu
          onSignOut={signOut}
          playerStatus={currentPlayerStatus}
          canTogglePlayerStatus={lobbyStatus === 'connected'}
          onTogglePlayerStatus={togglePlayerStatus}
          isMatchParticipant={matchRole === 'participant'}
          onRequestSurrender={() => {
            if (matchRole === 'participant') {
              matchSocket?.requestSurrender();
            }
          }}
        />
      </div>
      <SiteFooter />
      <GameInviteDialog currentPlayerNickname={profile?.nickname} />
    </div>
  );
}
