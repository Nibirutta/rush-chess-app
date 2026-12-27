import { useCallback, useEffect, useRef, useState } from 'react';
import { useLobbySocket, type InviteNotification } from '../../lobby';

const INVITE_DURATION_SECONDS = 10;

export function useGameInvite(currentPlayerNickname: string | undefined) {
  const { socket } = useLobbySocket();
  const [invite, setInvite] = useState<InviteNotification | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(
    INVITE_DURATION_SECONDS,
  );
  const activeInviteRef = useRef<InviteNotification | null>(null);

  const finishInvite = useCallback(
    (accepted: boolean) => {
      const activeInvite = activeInviteRef.current;
      if (!activeInvite || !socket) {
        return;
      }

      if (activeInvite.challenger === currentPlayerNickname) {
        socket.cancelInvite(activeInvite.inviteID);
      } else {
        socket.respondToInvite({
          inviteID: activeInvite.inviteID,
          accepted,
        });
      }
      activeInviteRef.current = null;
      setInvite(null);
    },
    [currentPlayerNickname, socket],
  );

  useEffect(() => {
    if (!socket) {
      return;
    }

    const unsubscribeInvite = socket.onInvite((receivedInvite) => {
      activeInviteRef.current = receivedInvite;
      setSecondsRemaining(INVITE_DURATION_SECONDS);
      setInvite(receivedInvite);
    });
    const clearInvite = () => {
      activeInviteRef.current = null;
      setInvite(null);
    };
    const unsubscribeAccepted = socket.onInviteAccepted(clearInvite);
    const unsubscribeNotAccepted = socket.onInviteNotAccepted(clearInvite);
    const unsubscribeExpired = socket.onInviteExpired(clearInvite);
    const unsubscribeCancelled = socket.onInviteCancelled(clearInvite);

    return () => {
      unsubscribeInvite();
      unsubscribeAccepted();
      unsubscribeNotAccepted();
      unsubscribeExpired();
      unsubscribeCancelled();
    };
  }, [socket]);

  useEffect(() => {
    if (!invite) {
      return;
    }

    const deadline = Date.now() + INVITE_DURATION_SECONDS * 1000;
    const intervalId = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsRemaining(remaining);

      if (remaining === 0) {
        if (invite.challenger !== currentPlayerNickname) {
          finishInvite(false);
        } else {
          activeInviteRef.current = null;
          setInvite(null);
        }
      }
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [finishInvite, invite, currentPlayerNickname]);

  useEffect(() => {
    if (!invite) {
      return;
    }

    const handlePageHide = () => finishInvite(false);
    window.addEventListener('pagehide', handlePageHide);
    return () => window.removeEventListener('pagehide', handlePageHide);
  }, [finishInvite, invite]);

  return {
    invite,
    secondsRemaining,
    isChallenger:
      invite !== null && invite.challenger === currentPlayerNickname,
    finishInvite,
  };
}
