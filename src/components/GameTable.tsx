import { PlayingCard } from "./PlayingCard";
import type { Card } from "../domain/poker";
import { useI18n } from "../i18n";

type GameTableProps = {
  holeCards: readonly Card[];
  opponentCards: readonly Card[];
  board: readonly Card[];
  boardCount: number;
  pot: number;
  heroStack: number;
  opponentStack: number;
  actor: string;
  revealOpponent?: boolean;
  winner?: "hero" | "opponent";
  winnerBest?: readonly string[];
};

function CardRow({
  cards,
  highlighted = [],
}: {
  cards: readonly Card[];
  highlighted?: readonly string[];
}) {
  return (
    <div className="card-row">
      {cards.map((item, index) => (
        <PlayingCard
          key={item.id}
          card={item}
          highlighted={highlighted.includes(item.id)}
          animationDelay={index * 70}
        />
      ))}
    </div>
  );
}

export function GameTable({
  holeCards,
  opponentCards,
  board,
  boardCount,
  pot,
  heroStack,
  opponentStack,
  actor,
  revealOpponent = false,
  winner,
  winnerBest = [],
}: GameTableProps) {
  const { t } = useI18n();
  const highlightedBest = winner ? winnerBest : [];
  return (
    <div className="poker-table game-table" aria-label={t("table.aria")}>
      <div className={`game-player game-opponent ${winner === "hero" ? "showdown-nonwinner" : ""}`}>
        <span>{t("table.opponentStack", { stack: opponentStack })}</span>
        {revealOpponent ? (
          <CardRow
            cards={opponentCards}
            highlighted={winner === "opponent" ? highlightedBest : []}
          />
        ) : (
          <div className="back-row" aria-label={t("table.hiddenCards")}>
            <span className="card-back">♠</span>
            <span className="card-back">♠</span>
          </div>
        )}
      </div>
      <div className="game-board">
        {boardCount > 0 ? (
          <CardRow cards={board.slice(0, boardCount)} highlighted={highlightedBest} />
        ) : (
          <p className="empty-board">{t("table.waitingFlop")}</p>
        )}
      </div>
      <div className="game-facts" aria-live="polite">
        <span>
          {t("common.pot")} <strong>{pot}</strong>
        </span>
        <span>{t("table.actor", { actor })}</span>
      </div>
      <div className={`game-player game-hero ${winner === "opponent" ? "showdown-nonwinner" : ""}`}>
        <span>{t("table.heroStack", { stack: heroStack })}</span>
        <CardRow cards={holeCards} highlighted={winner === "hero" ? highlightedBest : []} />
      </div>
    </div>
  );
}
