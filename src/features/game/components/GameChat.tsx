import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLobbySocket } from '../../lobby';

const MESSAGE_COOLDOWN_MS = 1000;

interface GameChatProps {
  messages: string[];
  isLoading: boolean;
  error: string | null;
}

function renderMessage(message: string) {
  const match = /^(\[[^\]]+\])([\s\S]*)$/.exec(message);

  if (!match) {
    return message;
  }

  return (
    <>
      <strong>{match[1]}</strong>
      {match[2]}
    </>
  );
}

export function GameChat({ messages, isLoading, error }: GameChatProps) {
  const { socket, status } = useLobbySocket();
  const [message, setMessage] = useState('');
  const [isOnCooldown, setIsOnCooldown] = useState(false);
  const lastSentAt = useRef<number | null>(null);
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesWindow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const windowElement = messagesWindow.current;

    if (windowElement) {
      windowElement.scrollTop = windowElement.scrollHeight;
    }
  }, [messages]);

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
        ref={messagesWindow}
        role="log"
        aria-label="Mensagens do chat"
        aria-live="polite"
      >
        <ul className="game-chat-message-list">
          {messages.map((chatMessage, index) => (
            <li className="game-chat-message" key={index}>
              {renderMessage(chatMessage)}
            </li>
          ))}
        </ul>
        {isLoading && (
          <p className="game-chat-status" role="status">
            Carregando mensagens...
          </p>
        )}
        {error && (
          <p className="game-chat-error" role="alert">
            {error}
          </p>
        )}
      </div>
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
