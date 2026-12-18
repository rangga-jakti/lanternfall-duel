# Lanternfall Duel: counter the suit, chain the lanterns

A floating night-market card duel against the Bell Keeper, who plays with
an open hand and a telegraphed intent. Three shrine lanes, four suits told
apart by colour and shape, and a chain that rewards committing to one suit.

| Duel | Count |
| --- | --- |
| Shrine lanes | 3 |
| Suits (Ember, Tide, Thorn, Star) | 4 |
| Cards in the catalogue | 20 |
| Life each side | 20 |
| Simulated games in the playtest | 60, split 30 to 30 |

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rangga-jakti/lanternfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rangga-jakti/lanternfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Ember beats Thorn, Thorn beats Tide, Tide beats Ember, and Star is wild.
A counter hit deals +2. Playing the same suit in a row builds a chain:
each next card of that suit enters stronger. Creatures hold a lane and
strike the foe across from them, or ring the bell for life when the lane
is open. Guards pull attacks onto themselves, swift cards strike at once,
and spells burn, freeze, snare, draw, or light the Grand Finale.

The Keeper's hand is face up and its intent banner names the card it is
saving for, so every turn is a read: counter the suit it holds, guard the
lane it threatens, or race it down before the big card lands.

No libraries, no network, no external assets: hand-written JavaScript,
canvas rendering and synthesized WebAudio sounds.

## How to play

Serve the game and open it in desktop Chrome:

```
node serve.ts
```

Then open http://localhost:8080. `?shot=cover|title|win|loss` stages the
deterministic screenshot scenes used for the entry screenshots.

## Controls

- Mouse: click a card in your hand, then click a shrine lane
- Keys 1 to 7: select a card, Q W E: play it to a lane
- Enter: end turn, your creatures strike
- R: restart the duel

## Tests

```
node playtest.js
```

Simulates 60 full games, greedy player against the Bell Keeper, and
checks life, hand and lantern bounds every turn.
