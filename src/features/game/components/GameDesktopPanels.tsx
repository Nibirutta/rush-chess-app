export function GameDesktopPanels() {
  return (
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
  );
}
