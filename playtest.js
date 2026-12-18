// Headless playtest: simulates full games with a greedy player against the
// Bell Keeper and checks the rules never break. Run: node playtest.js
import { CARD_BY_ID } from './game/src/cards.js';
import { canPlay, endTurn, finishFoeTurn, newGame, playCard } from './game/src/state.js';
import { keeperTurn } from './game/src/ai.js';

let passed = 0;
let failed = 0;
function check(name, ok) {
  if (ok) passed += 1;
  else {
    failed += 1;
    console.log(`FAIL ${name}`);
  }
}

function greedyPlayerTurn(game) {
  let guard = 0;
  while (guard++ < 10) {
    let moved = false;
    for (let i = 0; i < game.you.hand.length && !moved; i++) {
      const card = CARD_BY_ID[game.you.hand[i]];
      for (let lane = 0; lane < 3; lane++) {
        if (canPlay(game, game.you, i, lane)) {
          if (card.kind === 'spell' && card.spell === 'finale' && game.foe.board.filter(Boolean).length < 2) continue;
          playCard(game, game.you, i, lane);
          moved = true;
          break;
        }
      }
    }
    if (!moved || game.winner) break;
  }
}

let wins = 0;
let losses = 0;
let draws = 0;
for (let seed = 1; seed <= 60; seed++) {
  const game = newGame(seed * 977);
  game.phase = 'you';
  let turns = 0;
  while (!game.winner && turns++ < 60) {
    greedyPlayerTurn(game);
    if (game.winner) break;
    endTurn(game);
    if (game.winner) break;
    keeperTurn(game);
    if (game.winner) break;
    finishFoeTurn(game);
    check('life bounds', game.you.life <= 20 && game.foe.life <= 20);
    check('hand bounds', game.you.hand.length <= 7 && game.foe.hand.length <= 7);
    check('lantern bounds', game.you.lanterns <= 9 && game.foe.lanterns <= 9);
  }
  if (game.winner === 'you') wins += 1;
  else if (game.winner === 'foe') losses += 1;
  else draws += 1;
}

check('games finish', wins + losses >= 50);
check('player can win', wins > 0);
check('keeper can win', losses > 0);
console.log(`simulated 60 games: you ${wins}, keeper ${losses}, unfinished ${draws}`);
console.log(`playtest: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
