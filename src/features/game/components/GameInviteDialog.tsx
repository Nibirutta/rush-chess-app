import { useEffect, useRef } from 'react';
import { faCheck, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useGameInvite } from '../hooks/useGameInvite';

interface GameInviteDialogProps {
  currentPlayerNickname: string | undefined;
}

export function GameInviteDialog({
  currentPlayerNickname,
}: GameInviteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { invite, secondsRemaining, isChallenger, finishInvite } =
    useGameInvite(currentPlayerNickname);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (invite && !dialog.open) {
      dialog.showModal();
    } else if (!invite && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [invite]);

  if (!invite) {
    return <dialog ref={dialogRef} className="game-invite-dialog" />;
  }

  return (
    <dialog
      ref={dialogRef}
      className="game-invite-dialog"
      aria-labelledby="game-invite-title"
      aria-describedby="game-invite-participants"
      onCancel={(event) => {
        event.preventDefault();
        finishInvite(false);
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          finishInvite(false);
        }
      }}
    >
      <section className="game-invite-card">
        <button
          className="game-invite-close"
          type="button"
          aria-label="Fechar convite"
          onClick={() => finishInvite(false)}
        >
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </button>
        <h2 className="game-invite-title" id="game-invite-title">
          {isChallenger ? "Desafio Enviado" : "Desafio Recebido"}
        </h2>
        <p className="game-invite-participants" id="game-invite-participants">
          <span>{invite.challenger}</span>
          <strong>ꪜડ</strong> !-- Trocar depois por um icone?
          <span>{invite.opponent}</span>
        </p>
        <div className="game-invite-actions">
          {isChallenger ? (
            <button
              className="game-invite-action game-invite-action-decline"
              type="button"
              onClick={() => finishInvite(false)}
            >
              <span className="game-invite-action-icon">
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </span>
              <span>Cancelar desafio</span>
            </button>
          ) : (
            <>
              <button
                className="game-invite-action game-invite-action-accept"
                type="button"
                onClick={() => finishInvite(true)}
              >
                <span className="game-invite-action-icon">
                  <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
                </span>
                <span>Aceitar</span>
              </button>
              <button
                className="game-invite-action game-invite-action-decline"
                type="button"
                onClick={() => finishInvite(false)}
              >
                <span className="game-invite-action-icon">
                  <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
                </span>
                <span>Recusar</span>
              </button>
            </>
          )}
        </div>
        <p className="game-invite-countdown" aria-live="polite">
          Convite expira em{' '}
          <strong>00:{secondsRemaining.toString().padStart(2, '0')}</strong>
        </p>
      </section>
    </dialog>
  );
}
