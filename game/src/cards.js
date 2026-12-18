// Card catalogue for Lanternfall Duel.
// Four suits, told apart by colour and shape: Ember is an orange triangle,
// Tide a blue drop, Thorn a green leaf and Star a gold star that is wild.

export const SUITS = {
  ember: { name: 'Ember', color: '#ff7a2f', dark: '#8a2f0d', shape: 'triangle', beats: 'thorn' },
  tide: { name: 'Tide', color: '#2fb7ff', dark: '#0d4d8a', shape: 'drop', beats: 'ember' },
  thorn: { name: 'Thorn', color: '#4ade6a', dark: '#14532d', shape: 'leaf', beats: 'tide' },
  star: { name: 'Star', color: '#ffd94d', dark: '#8a6a0d', shape: 'star', beats: null },
};

export function counterBonus(attackerSuit, defenderSuit) {
  if (!defenderSuit) return 0;
  if (attackerSuit === 'star') return 1;
  return SUITS[attackerSuit].beats === defenderSuit ? 2 : 0;
}

export const CARDS = [
  { id: 'cinder-fox', name: 'Cinder Fox', suit: 'ember', kind: 'creature', cost: 1, atk: 2, hp: 1, text: 'Swift: strikes at once.', swift: true },
  { id: 'lantern-imp', name: 'Lantern Imp', suit: 'ember', kind: 'creature', cost: 2, atk: 3, hp: 2, text: 'A grin full of sparks.' },
  { id: 'kiln-golem', name: 'Kiln Golem', suit: 'ember', kind: 'creature', cost: 4, atk: 4, hp: 6, text: 'Guard: foes must hit it first.', guard: true },
  { id: 'ember-dragon', name: 'Ember Dragon', suit: 'ember', kind: 'creature', cost: 6, atk: 7, hp: 6, text: 'The market holds its breath.' },
  { id: 'spark-festival', name: 'Spark Festival', suit: 'ember', kind: 'spell', cost: 2, text: 'Deal 3 to a lane foe.', spell: 'burn', amount: 3 },
  { id: 'koi-scout', name: 'Koi Scout', suit: 'tide', kind: 'creature', cost: 1, atk: 1, hp: 3, text: 'Draw a card when played.', draw: 1 },
  { id: 'tide-serpent', name: 'Tide Serpent', suit: 'tide', kind: 'creature', cost: 3, atk: 3, hp: 4, text: 'It counts the lanterns.' },
  { id: 'moon-jelly', name: 'Moon Jelly', suit: 'tide', kind: 'creature', cost: 2, atk: 1, hp: 5, text: 'Guard: foes must hit it first.', guard: true },
  { id: 'drowned-bell', name: 'Drowned Bell', suit: 'tide', kind: 'creature', cost: 5, atk: 5, hp: 7, text: 'Every toll is a wave.' },
  { id: 'sudden-rain', name: 'Sudden Rain', suit: 'tide', kind: 'spell', cost: 2, text: 'Freeze a lane: it skips its strike.', spell: 'freeze' },
  { id: 'thorn-sprite', name: 'Thorn Sprite', suit: 'thorn', kind: 'creature', cost: 1, atk: 2, hp: 2, text: 'Small, smug, sharp.' },
  { id: 'briar-knight', name: 'Briar Knight', suit: 'thorn', kind: 'creature', cost: 3, atk: 4, hp: 3, text: 'Swift: strikes at once.', swift: true },
  { id: 'old-willow', name: 'Old Willow', suit: 'thorn', kind: 'creature', cost: 4, atk: 2, hp: 8, text: 'Guard. Heal 2 when played.', guard: true, heal: 2 },
  { id: 'night-orchid', name: 'Night Orchid', suit: 'thorn', kind: 'creature', cost: 5, atk: 6, hp: 5, text: 'It blooms only for winners.' },
  { id: 'root-snare', name: 'Root Snare', suit: 'thorn', kind: 'spell', cost: 1, text: 'Deal 2 to a lane foe, gain 1 lantern.', spell: 'snare', amount: 2 },
  { id: 'star-fox', name: 'Star Fox', suit: 'star', kind: 'creature', cost: 3, atk: 3, hp: 3, text: 'Wild suit: +1 against any foe.' },
  { id: 'comet-dancer', name: 'Comet Dancer', suit: 'star', kind: 'creature', cost: 4, atk: 5, hp: 4, text: 'Swift: strikes at once.', swift: true },
  { id: 'wish-lantern', name: 'Wish Lantern', suit: 'star', kind: 'spell', cost: 2, text: 'Draw 2 cards.', spell: 'draw', amount: 2 },
  { id: 'grand-finale', name: 'Grand Finale', suit: 'star', kind: 'spell', cost: 5, text: 'Deal 3 to every foe creature.', spell: 'finale', amount: 3 },
  { id: 'paper-crane', name: 'Paper Crane', suit: 'star', kind: 'creature', cost: 1, atk: 1, hp: 1, text: 'Draw a card when played.', draw: 1 },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function buildDeck(seed) {
  const ids = [];
  for (const card of CARDS) {
    ids.push(card.id);
    if (card.cost <= 3) ids.push(card.id);
  }
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}
