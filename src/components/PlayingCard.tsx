import type { Card } from "../domain/poker";
import { useI18n } from "../i18n";

type PlayingCardProps = {
  card: Card;
  selected?: boolean;
  highlighted?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  animationDelay?: number;
  className?: string;
};

export function PlayingCard({
  card,
  selected = false,
  highlighted = false,
  disabled = false,
  onSelect,
  animationDelay = 0,
  className = "",
}: PlayingCardProps) {
  const { t } = useI18n();
  const suitNames = {
    "♠": t("card.spades"),
    "♥": t("card.hearts"),
    "♦": t("card.diamonds"),
    "♣": t("card.clubs"),
  } as const;
  const red = card.suit === "♥" || card.suit === "♦";
  const classes = `playing-card deal-card ${red ? "text-[#bd2b25]" : "text-[#111]"} ${
    selected || highlighted ? "card-selected" : ""
  } ${className}`;
  const label = `${suitNames[card.suit]} ${card.rank}${selected ? t("card.selected") : ""}`;
  const content = (
    <>
      <span className="card-corner">
        <span>{card.rank}</span>
        <span>{card.suit}</span>
      </span>
      <span aria-hidden="true" className="card-suit">
        {card.suit}
      </span>
    </>
  );

  return onSelect ? (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      disabled={disabled}
      className={classes}
      style={{ animationDelay: `${animationDelay}ms` }}
      onClick={onSelect}
    >
      {content}
    </button>
  ) : (
    <div aria-label={label} className={classes} style={{ animationDelay: `${animationDelay}ms` }}>
      {content}
    </div>
  );
}
