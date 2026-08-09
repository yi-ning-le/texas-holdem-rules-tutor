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
    <div className="card-row flex justify-center gap-[clamp(0.22rem,1.2vw,0.75rem)]">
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
    <div
      className="poker-table game-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] min-h-[25rem]! min-[760px]:min-h-[34rem]! min-[1000px]:min-h-[calc(100vh-7.5rem)]! [&_.playing-card]:w-[clamp(3.05rem,14vw,6.25rem)]!"
      aria-label={t("table.aria")}
    >
      <div
        className={`game-player game-opponent top-[3%] left-1/2 grid justify-items-center gap-[0.35rem] [transform:translateX(-50%)] ${winner === "hero" ? "showdown-nonwinner opacity-[0.78] [&>span]:border-[#4f6171]! [&>span]:text-[#b7c0c7]!" : ""}`}
      >
        <span className="rounded-full border border-(--blue) bg-[rgba(4,12,18,0.9)] px-[0.7rem] py-1 text-[0.75rem] font-extrabold">
          {t("table.opponentStack", { stack: opponentStack })}
        </span>
        {revealOpponent ? (
          <CardRow
            cards={opponentCards}
            highlighted={winner === "opponent" ? highlightedBest : []}
          />
        ) : (
          <div
            className="back-row flex justify-center gap-1 [&>.card-back]:grid [&>.card-back]:w-[clamp(2.75rem,10vw,3.6rem)] [&>.card-back]:place-items-center [&>.card-back]:rounded-[0.4rem] [&>.card-back]:border-2 [&>.card-back]:border-[#dbe4ec] [&>.card-back]:text-[rgba(255,255,255,0.7)] [&>.card-back]:[aspect-ratio:0.7] [&>.card-back]:[background:repeating-linear-gradient(45deg,#163d73,#163d73_5px,#0d2b55_5px,#0d2b55_10px)] [&>button.card-back]:cursor-pointer"
            aria-label={t("table.hiddenCards")}
          >
            <span className="card-back">♠</span>
            <span className="card-back">♠</span>
          </div>
        )}
      </div>
      <div className="game-board top-[39%] left-1/2 w-[96%] [transform:translate(-50%,-50%)] min-[760px]:top-[42%]">
        {boardCount > 0 ? (
          <CardRow cards={board.slice(0, boardCount)} highlighted={highlightedBest} />
        ) : (
          <p className="empty-board m-auto w-[min(90%,18rem)] rounded-[0.8rem] border border-dashed border-[rgba(120,180,157,0.5)] p-[1.4rem_1rem] text-center text-[#8bb3a5]">
            {t("table.waitingFlop")}
          </p>
        )}
      </div>
      <div
        className="game-facts top-[64%] left-1/2 flex gap-2 whitespace-nowrap [transform:translateX(-50%)] min-[760px]:top-[65%]"
        aria-live="polite"
      >
        <span className="rounded-full border border-[rgba(118,166,219,0.45)] bg-[rgba(4,20,26,0.82)] px-[0.65rem] py-[0.4rem] text-[0.7rem] text-[#9eb2c4]">
          {t("common.pot")} <strong className="text-white">{pot}</strong>
        </span>
        <span className="rounded-full border border-[rgba(118,166,219,0.45)] bg-[rgba(4,20,26,0.82)] px-[0.65rem] py-[0.4rem] text-[0.7rem] text-[#9eb2c4]">
          {t("table.actor", { actor })}
        </span>
      </div>
      <div
        className={`game-player game-hero bottom-[3%] left-1/2 grid justify-items-center gap-[0.35rem] [transform:translateX(-50%)] ${winner === "opponent" ? "showdown-nonwinner opacity-[0.78] [&>span]:border-[#4f6171]! [&>span]:text-[#b7c0c7]!" : ""}`}
      >
        <span className="rounded-full border border-(--gold) bg-[rgba(4,12,18,0.9)] px-[0.7rem] py-1 text-[0.75rem] font-extrabold text-(--gold)">
          {t("table.heroStack", { stack: heroStack })}
        </span>
        <CardRow cards={holeCards} highlighted={winner === "hero" ? highlightedBest : []} />
      </div>
    </div>
  );
}
