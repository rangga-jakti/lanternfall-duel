// Lanternfall Duel entry point: input, turn flow, staged screenshot scenes.

import { CARD_BY_ID } from './cards.js';
import { endTurn, finishFoeTurn, newGame, playCard } from './state.js';
import { keeperIntent, keeperTurn } from './ai.js';
import { CARD_H, CARD_W, H, LANE_X, W, drawBattle, drawEnd, drawTitle } from './render.js';
import { playBellSound, playCardSound, playHitSound, playTurnSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

let game = newGame();
game.phase = 'title';
game.intent = keeperIntent(game);

function stageCreature(side, lane, id, atk, hp) {
  const card = CARD_BY_ID[id];
  side.board[lane] = { ...card, atk, hp, maxHp: card.hp, frozen: false };
}

function stageCover() {
  game = newGame(424242);
  game.phase = 'you';
  game.turn = 6;
  game.you.life = 14;
  game.foe.life = 11;
  game.you.maxLanterns = 6;
  game.you.lanterns = 6;
  game.foe.maxLanterns = 6;
  game.foe.lanterns = 2;
  game.you.hand = ['ember-dragon', 'sudden-rain', 'briar-knight', 'wish-lantern', 'cinder-fox'];
  game.foe.hand = ['drowned-bell', 'spark-festival', 'thorn-sprite', 'comet-dancer', 'koi-scout'];
  stageCreature(game.foe, 0, 'kiln-golem', 4, 3);
  stageCreature(game.foe, 1, 'tide-serpent', 3, 2);
  stageCreature(game.foe, 2, 'night-orchid', 6, 5);
  stageCreature(game.you, 0, 'old-willow', 2, 6);
  stageCreature(game.you, 1, 'lantern-imp', 5, 4);
  stageCreature(game.you, 2, 'star-fox', 3, 3);
  game.you.board[1].frozen = false;
  game.foe.board[1].frozen = true;
  game.chainSuit = 'ember';
  game.chainCount = 3;
  game.crowns = 4;
  game.foeCrowns = 3;
  game.selected = 0;
  game.intent = 'Intent: the Keeper holds Drowned Bell (tide). Counter it.';
  game.log = [
    'Ember chain x3: +2 power.',
    'Lantern Imp hits Tide Serpent for 5 (counter +2).',
    'Night Orchid rings the bell for 6 life.',
    'Sudden Rain froze Tide Serpent stiff.',
  ];
  game.floats = [
    { lane: 1, side: 'foe', text: '-5', kind: 'hurt' },
    { lane: 2, side: 'you', text: '-6 life', kind: 'hurt' },
  ];
}

function stageEnd(won) {
  stageCover();
  game.phase = 'over';
  game.winner = won ? 'you' : 'foe';
  game.you.life = won ? 9 : 0;
  game.foe.life = won ? 0 : 7;
  game.crowns = won ? 9 : 5;
  game.foeCrowns = won ? 6 : 10;
  game.turn = 11;
  game.selected = -1;
  game.floats = [];
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') stageCover();
else if (shot === 'win') stageEnd(true);
else if (shot === 'loss') stageEnd(false);
else if (shot === 'title') {
  stageCover();
  game.phase = 'title';
}

function restart() {
  game = newGame((Math.random() * 1e9) | 0);
  game.phase = 'you';
  game.intent = keeperIntent(game);
  playTurnSound();
}

function tryPlay(lane) {
  if (game.phase !== 'you' || game.selected < 0) return;
  if (playCard(game, game.you, game.selected, lane)) {
    playCardSound();
    game.selected = -1;
    if (game.winner) playBellSound(game.winner === 'you');
  } else {
    playHitSound();
  }
}

function doEndTurn() {
  if (game.phase !== 'you' || game.winner) return;
  playHitSound();
  endTurn(game);
  if (game.winner) {
    playBellSound(game.winner === 'you');
    return;
  }
  setTimeout(() => {
    keeperTurn(game);
    playCardSound();
    setTimeout(() => {
      finishFoeTurn(game);
      game.intent = keeperIntent(game);
      playTurnSound();
      if (game.winner) playBellSound(game.winner === 'you');
    }, 650);
  }, 650);
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('click', (event) => {
  const { x, y } = canvasPos(event);
  if (game.phase === 'title' || game.phase === 'over') {
    restart();
    return;
  }
  if (x >= 24 && x <= 172 && y >= 560 && y <= 624) {
    doEndTurn();
    return;
  }
  const hand = game.you.hand;
  for (let i = 0; i < hand.length; i++) {
    const cx = 640 - (hand.length * 142) / 2 + i * 142;
    const cy = game.selected === i ? 502 : 528;
    if (x >= cx && x <= cx + CARD_W && y >= cy && y <= cy + 176) {
      game.selected = game.selected === i ? -1 : i;
      playCardSound();
      return;
    }
  }
  for (let lane = 0; lane < 3; lane++) {
    if (Math.abs(x - LANE_X[lane]) <= 90 && y >= 200 && y <= 540) {
      tryPlay(lane);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  if (game.phase === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    restart();
    return;
  }
  if (event.key === 'r' || event.key === 'R') {
    restart();
    return;
  }
  if (event.key === 'Enter') {
    doEndTurn();
    return;
  }
  const num = Number(event.key);
  if (num >= 1 && num <= game.you.hand.length) {
    game.selected = num - 1;
    playCardSound();
    return;
  }
  const laneKeys = { q: 0, w: 1, e: 2 };
  const lane = laneKeys[event.key.toLowerCase()];
  if (lane !== undefined) tryPlay(lane);
});

function frame(t) {
  if (game.phase === 'title') drawTitle(ctx, game, t);
  else if (game.phase === 'over') drawEnd(ctx, game, t, game.winner === 'you');
  else drawBattle(ctx, game, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
