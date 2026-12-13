import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLobbySocket } from '../../lobby';

const MESSAGE_COOLDOWN_MS = 1000;

export function GameChat() {
  const { socket, status } = useLobbySocket();
  const [message, setMessage] = useState('');
  const [isOnCooldown, setIsOnCooldown] = useState(false);
  const lastSentAt = useRef<number | null>(null);
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (cooldownTimer.current !== null) {
        clearTimeout(cooldownTimer.current);
      }
    },
    [],
  );

  const sendMessage = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = message.trim();
    const now = Date.now();

    if (
      !content ||
      !socket ||
      status !== 'connected' ||
      (lastSentAt.current !== null &&
        now - lastSentAt.current < MESSAGE_COOLDOWN_MS)
    ) {
      return;
    }

    socket.sendMessage({ content });
    lastSentAt.current = now;
    setMessage('');
    setIsOnCooldown(true);

    cooldownTimer.current = setTimeout(() => {
      setIsOnCooldown(false);
      cooldownTimer.current = null;
    }, MESSAGE_COOLDOWN_MS);
  };

  return (
    <div className="game-chat">
      <div
        className="game-chat-messages"
        role="log"
        aria-label="Mensagens do chat"
        aria-live="polite"
      />
      <form className="game-chat-input-bar" onSubmit={sendMessage}>
        <input
          className="game-chat-input"
          type="text"
          value={message}
          maxLength={200}
          aria-label="Digite uma mensagem"
          placeholder="Digite uma mensagem..."
          onChange={(event) => setMessage(event.target.value)}
        />
        <button
          className="game-carousel-button game-chat-send-button"
          type="submit"
          aria-label="Enviar mensagem"
          disabled={
            !message.trim() || !socket || status !== 'connected' || isOnCooldown
          }
        >
          <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
