import { useEffect, useRef, useState } from 'react';
import { getMessages, useLobbySocket } from '../../lobby';

const mergeHistoryWithLiveMessages = (
  history: string[],
  liveMessages: string[],
) => {
  const maxOverlap = Math.min(history.length, liveMessages.length);

  for (let overlap = maxOverlap; overlap > 0; overlap--) {
    const historySuffix = history.slice(history.length - overlap);
    const livePrefix = liveMessages.slice(0, overlap);
    const matches = historySuffix.every(
      (message, index) => message === livePrefix[index],
    );

    if (matches) {
      return [...history, ...liveMessages.slice(overlap)];
    }
  }

  return [...history, ...liveMessages];
};

export function useLobbyMessages() {
  const { socket } = useLobbySocket();
  const [messages, setMessages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const liveMessages = useRef<string[]>([]);

  useEffect(() => {
    let isCurrent = true;

    getMessages()
      .then((recentMessages) => {
        if (!isCurrent) {
          return;
        }

        const history = [...recentMessages].reverse();
        setMessages(
          mergeHistoryWithLiveMessages(history, liveMessages.current),
        );
        setIsLoading(false);
      })
      .catch((requestError: unknown) => {
        if (!isCurrent) {
          return;
        }

        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Não foi possível carregar as mensagens do chat.',
        );
        setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    if (!socket) {
      return;
    }

    return socket.onMessage(({ message }) => {
      liveMessages.current.push(message);
      setMessages((currentMessages) => [...currentMessages, message]);
    });
  }, [socket]);

  return { messages, isLoading, error };
}
