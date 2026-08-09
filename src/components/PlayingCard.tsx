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
  const classes = `playing-card deal-card relative w-[clamp(3.15rem,15vw,6rem)] flex-[0_1_auto] overflow-hidden rounded-[clamp(0.35rem,1.2vw,0.65rem)] border-2 border-[#e4e6e5] [container-type:inline-size] [aspect-ratio:0.7] [background:linear-gradient(145deg,#fff,#e8e8e4)] [box-shadow:0_5px_10px_rgba(0,0,0,0.34)] [transition:transform_180ms_ease,box-shadow_180ms_ease,border-color_180ms_ease] [animation:deal-in_480ms_cubic-bezier(0.2,0.9,0.3,1)_both] min-[760px]:w-[clamp(3.7rem,8vw,6.1rem)] min-[1000px]:w-[clamp(4rem,6vw,6.5rem)] [&:is(button):not(:disabled)]:cursor-pointer [&:is(button):hover:not(:disabled)]:[transform:translateY(-0.3rem)] ${red ? "text-[#bd2b25]" : "text-[#111]"} ${
    selected || highlighted
      ? "card-selected [&.card-selected]:border-(--gold) [&.card-selected]:[transform:translateY(-0.45rem)] [&.card-selected]:[box-shadow:0_0_0_3px_var(--blue),0_0_20px_rgba(242,206,100,0.65)] [&.card-selected:is(button):hover:not(:disabled)]:[transform:translateY(-0.45rem)] [&.card-selected:is(button):disabled]:opacity-100!"
      : ""
  } ${className}`;
  const label = `${suitNames[card.suit]} ${card.rank}${selected ? t("card.selected") : ""}`;
  const content = (
    <>
      <span className="card-corner absolute top-1 left-[0.3rem] grid justify-items-center [font:800_clamp(0.7rem,22cqw,1.25rem)/0.95_Georgia,serif]">
        <span>{card.rank}</span>
        <span>{card.suit}</span>
      </span>
      <span
        aria-hidden="true"
        className="card-suit absolute top-1/2 left-1/2 text-[clamp(1.45rem,55cqw,3.25rem)] leading-none [transform:translate(-50%,-50%)]"
      >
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
