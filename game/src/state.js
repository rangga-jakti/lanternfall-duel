// Pure game state and rules for Lanternfall Duel. No DOM in here, so the
// same rules run in the browser and in the Node playtest.

import { CARD_BY_ID, buildDeck, counterBonus } from './cards.js';

export const LANES = ['West Shrine', 'Bell Bridge', 'East Shrine'];
export const START_LIFE = 20;

function makeSide(name, seed) {
  return {
    name,
    life: START_LIFE,
    lanterns: 0,
    maxLanterns: 0,
    deck: buildDeck(seed),
    hand: [],
    board: [null, null, null],
    discard: 0,
  };
}

export function newGame(seed = 20261218) {
  const game = {
    turn: 1,
    phase: 'title',
    you: makeSide('You', seed),
    foe: makeSide('The Bell Keeper', seed * 7 + 13),
    chainSuit: null,
    chainCount: 0,
    selected: -1,
    log: ['The lanterns rise. Your move.'],
    floats: [],
    winner: null,
    crowns: 0,
    foeCrowns: 0,
    intent: 'The Keeper is watching your hand.',
  };
  drawCards(game.you, 5);
  drawCards(game.foe, 5);
  startTurn(game, game.you);
  return game;
}

export function drawCards(side, n) {
  for (let i = 0; i < n && side.hand.length < 7; i++) {
    if (side.deck.length === 0) break;
    side.hand.push(side.deck.pop());
  }
}

export function startTurn(game, side) {
  side.maxLanterns = Math.min(8, side.maxLanterns + 1);
  side.lanterns = side.maxLanterns;
  if (game.turn > 1 || side === game.foe) drawCards(side, 1);
  if (side === game.you) {
    game.chainSuit = null;
    game.chainCount = 0;
    game.selected = -1;
  }
}

function note(game, text) {
  game.log.unshift(text);
  game.log = game.log.slice(0, 4);
}

export function chainBonusFor(game, card) {
  if (game.chainSuit === card.suit || card.suit === 'star') return Math.min(3, game.chainCount);
  return 0;
}

export function canPlay(game, side, handIndex, lane) {
  const card = CARD_BY_ID[side.hand[handIndex]];
  if (!card || side.lanterns < card.cost) return false;
  if (card.kind === 'creature') return side.board[lane] === null;
  if (card.spell === 'burn' || card.spell === 'snare' || card.spell === 'freeze') {
    const foe = side === game.you ? game.foe : game.you;
    return foe.board[lane] !== null;
  }
  return true;
}

function hurtCreature(game, owner, lane, amount, label) {
  const creature = owner.board[lane];
  if (!creature) return;
  creature.hp -= amount;
  game.floats.push({ lane, side: owner === game.you ? 'you' : 'foe', text: `-${amount}`, kind: 'hurt' });
  if (creature.hp <= 0) {
    note(game, `${creature.name} falls${label ? ` to ${label}` : ''}.`);
    owner.board[lane] = null;
    owner.discard += 1;
    if (owner === game.foe) game.crowns += 1;
    else game.foeCrowns += 1;
  }
}

export function strike(game, attackerSide, lane) {
  const defenderSide = attackerSide === game.you ? game.foe : game.you;
  const attacker = attackerSide.board[lane];
  if (!attacker || attacker.frozen) {
    if (attacker) attacker.frozen = false;
    return;
  }
  const guardLane = defenderSide.board.findIndex((c) => c && c.guard);
  const targetLane = defenderSide.board[lane] ? lane : guardLane;
  if (targetLane >= 0 && defenderSide.board[targetLane]) {
    const defender = defenderSide.board[targetLane];
    const bonus = counterBonus(attacker.suit, defender.suit);
    const damage = attacker.atk + bonus;
    note(game, `${attacker.name} hits ${defender.name} for ${damage}${bonus ? ` (counter +${bonus})` : ''}.`);
    hurtCreature(game, defenderSide, targetLane, damage, attacker.name);
    if (defenderSide.board[targetLane]) {
      hurtCreature(game, attackerSide, lane, Math.max(0, defender.atk - 1), defender.name);
    }
  } else {
    defenderSide.life -= attacker.atk;
    game.floats.push({ lane, side: defenderSide === game.you ? 'you' : 'foe', text: `-${attacker.atk} life`, kind: 'hurt' });
    note(game, `${attacker.name} rings the bell for ${attacker.atk} life.`);
  }
  checkEnd(game);
}

export function playCard(game, side, handIndex, lane) {
  if (!canPlay(game, side, handIndex, lane)) return false;
  const card = CARD_BY_ID[side.hand[handIndex]];
  side.hand.splice(handIndex, 1);
  side.lanterns -= card.cost;
  const foe = side === game.you ? game.foe : game.you;
  let chain = 0;
  if (side === game.you) {
    chain = chainBonusFor(game, card);
    if (game.chainSuit === card.suit || card.suit === 'star') game.chainCount += 1;
    else {
      game.chainSuit = card.suit;
      game.chainCount = 1;
    }
    if (chain > 0) note(game, `${card.suit} chain x${game.chainCount}: +${chain} power.`);
  }
  if (card.kind === 'creature') {
    side.board[lane] = {
      ...card,
      atk: card.atk + chain,
      hp: card.hp + chain,
      maxHp: card.hp + chain,
      frozen: false,
    };
    note(game, `${side.name} play ${card.name} on ${LANES[lane]}.`);
    if (card.draw) drawCards(side, card.draw);
    if (card.heal) side.life = Math.min(START_LIFE, side.life + card.heal);
    if (card.swift) strike(game, side, lane);
  } else {
    note(game, `${side.name} cast ${card.name}.`);
    if (card.spell === 'burn') hurtCreature(game, foe, lane, card.amount + chain, card.name);
    if (card.spell === 'snare') {
      hurtCreature(game, foe, lane, card.amount + chain, card.name);
      side.lanterns = Math.min(9, side.lanterns + 1);
    }
    if (card.spell === 'freeze' && foe.board[lane]) {
      foe.board[lane].frozen = true;
      note(game, `${foe.board[lane].name} is frozen stiff.`);
    }
    if (card.spell === 'draw') drawCards(side, card.amount);
    if (card.spell === 'finale') {
      for (let l = 0; l < 3; l++) hurtCreature(game, foe, l, card.amount + chain, card.name);
    }
    side.discard += 1;
  }
  checkEnd(game);
  return true;
}

export function endTurn(game) {
  if (game.winner) return;
  for (let lane = 0; lane < 3; lane++) strike(game, game.you, lane);
  if (game.winner) return;
  game.phase = 'foe';
  game.turn += 1;
  startTurn(game, game.foe);
}

export function finishFoeTurn(game) {
  for (let lane = 0; lane < 3; lane++) strike(game, game.foe, lane);
  if (game.winner) return;
  game.phase = 'you';
  startTurn(game, game.you);
  note(game, `Turn ${game.turn}. The lanterns are yours.`);
}

export function checkEnd(game) {
  if (game.foe.life <= 0) {
    game.winner = 'you';
    game.phase = 'over';
  } else if (game.you.life <= 0) {
    game.winner = 'foe';
    game.phase = 'over';
  }
}

export function scoreLine(game) {
  return `Crowns ${game.crowns} to ${game.foeCrowns} - Life ${game.you.life} to ${game.foe.life}`;
}
