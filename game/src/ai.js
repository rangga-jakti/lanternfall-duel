// The Bell Keeper: a readable opponent. It counters your suits, guards the
// lane you threaten most, and telegraphs its plan in the intent banner so
// you can read and counter it.

import { CARD_BY_ID, counterBonus } from './cards.js';
import { canPlay, playCard } from './state.js';

export function keeperIntent(game) {
  const foe = game.foe;
  const best = foe.hand
    .map((id) => CARD_BY_ID[id])
    .filter((c) => c.cost <= foe.maxLanterns + 1)
    .sort((a, b) => b.cost - a.cost)[0];
  if (!best) return 'The Keeper has no strong card ready.';
  if (best.kind === 'spell') return `Intent: the Keeper may cast ${best.name}.`;
  return `Intent: the Keeper holds ${best.name} (${best.suit}). Counter it.`;
}

function laneScore(game, card, lane) {
  const yours = game.you.board[lane];
  let score = card.cost * 2;
  if (yours) {
    score += counterBonus(card.suit, yours.suit) * 3;
    if (card.atk + counterBonus(card.suit, yours.suit) >= yours.hp) score += 6;
    score += yours.atk;
  } else {
    score += 4;
  }
  if (card.guard && game.you.board.some(Boolean)) score += 3;
  if (card.swift) score += 2;
  return score;
}

export function keeperTurn(game) {
  const foe = game.foe;
  let guard = 0;
  while (guard++ < 8) {
    let bestMove = null;
    for (let i = 0; i < foe.hand.length; i++) {
      const card = CARD_BY_ID[foe.hand[i]];
      for (let lane = 0; lane < 3; lane++) {
        if (!canPlay(game, foe, i, lane)) continue;
        let score = card.kind === 'creature' ? laneScore(game, card, lane) : card.cost * 2 + 3;
        if (card.spell === 'finale' && game.you.board.filter(Boolean).length < 2) score -= 8;
        if (card.spell === 'draw' && foe.hand.length > 5) score -= 6;
        if (!bestMove || score > bestMove.score) bestMove = { i, lane, score };
      }
    }
    if (!bestMove || bestMove.score < 2) break;
    if (!playCard(game, foe, bestMove.i, bestMove.lane)) break;
    if (game.winner) break;
  }
  game.intent = keeperIntent(game);
}
