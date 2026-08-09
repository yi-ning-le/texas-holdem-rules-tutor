export type AnswerKind = "correct" | "legal-but-off-target" | "illegal" | "incorrect";
export type PokerAction = "fold" | "check" | "call" | "raise" | "all-in";

export type AnswerResult = {
  kind: AnswerKind;
  explanation: string;
  nextPot?: number;
  nextStack?: number;
};

export type ActionContext = {
  pot: number;
  stack: number;
  toCall: number;
};

export function getLegalActions(context: ActionContext): PokerAction[] {
  const actions: PokerAction[] = ["fold"];
  if (context.toCall === 0) actions.push("check");
  if (context.toCall > 0 && context.stack >= context.toCall) actions.push("call");
  if (context.stack > context.toCall) actions.push("raise");
  if (context.stack > 0) actions.push("all-in");
  return actions;
}

export function answerTeachingAction(action: PokerAction, context: ActionContext): AnswerResult {
  if (!getLegalActions(context).includes(action)) {
    return {
      kind: "illegal",
      explanation: "当前不可过牌：对手已经下注 50，你必须弃牌、跟注或加注。",
    };
  }

  if (action === "call") {
    return {
      kind: "correct",
      explanation: "跟注 50 与对手本轮投入相同，你可以继续游戏且没有提高下注额。",
      nextPot: context.pot + context.toCall * 2,
      nextStack: context.stack - context.toCall,
    };
  }

  if (action === "check") {
    return {
      kind: "correct",
      explanation: "无人下注时可以过牌，不投入筹码并把行动交给下一位玩家。",
    };
  }

  const explanations: Record<Exclude<PokerAction, "check" | "call">, string> = {
    fold: "弃牌在规则上合法，但会立即放弃这手牌，不符合继续游戏的目标。",
    raise: "加注在规则上合法，但会提高下注额，不符合题目目标。",
    "all-in": "全押在规则上合法，但会增加下注额，不符合题目目标。",
  };

  return { kind: "legal-but-off-target", explanation: explanations[action] };
}
