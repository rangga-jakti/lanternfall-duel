// Canvas rendering for Lanternfall Duel: a floating night market, three
// shrine lanes, and cards drawn big enough to read at thumbnail size.

import { CARD_BY_ID, SUITS } from './cards.js';
import { LANES } from './state.js';

export const W = 1280;
export const H = 720;
export const LANE_X = [400, 640, 880];
export const CARD_W = 132;
export const CARD_H = 184;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSuitShape(ctx, suit, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);
  const s = size;
  ctx.beginPath();
  if (suit === 'ember') {
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.95, s * 0.85);
    ctx.lineTo(-s * 0.95, s * 0.85);
    ctx.closePath();
  } else if (suit === 'tide') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s, s * 0.2, s * 0.7, s, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s, -s, s * 0.2, 0, -s);
  } else if (suit === 'thorn') {
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s, -s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s, -s * 0.2, 0, -s);
  } else {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s : s * 0.45;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

function drawBackdrop(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#101736');
  sky.addColorStop(0.55, '#1d2450');
  sky.addColorStop(1, '#0a2e3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(1140, 84, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d2450';
  ctx.beginPath();
  ctx.arc(1118, 72, 40, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W;
    const y = (i * 97) % 300;
    ctx.fillStyle = `rgba(255,244,214,${0.25 + ((i * 7) % 10) / 18})`;
    ctx.fillRect(x, y, 2, 2);
  }
  const lanternColors = ['#ff7a2f', '#ffd94d', '#ff5d8f', '#2fb7ff', '#4ade6a'];
  for (let row = 0; row < 2; row++) {
    const yBase = 26 + row * 44;
    ctx.strokeStyle = 'rgba(247,234,208,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    ctx.quadraticCurveTo(W / 2, yBase + 54, W, yBase);
    ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const p = i / 10;
      const x = p * W;
      const y = yBase + Math.sin(p * Math.PI) * 40 + Math.sin(t / 700 + i) * 2;
      const color = lanternColors[(i + row * 2) % lanternColors.length];
      const glow = ctx.createRadialGradient(x, y + 16, 2, x, y + 16, 34);
      glow.addColorStop(0, color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y + 16, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      roundRect(ctx, x - 11, y + 4, 22, 26, 9);
      ctx.fill();
      ctx.fillStyle = 'rgba(60,20,0,0.55)';
      ctx.fillRect(x - 11, y + 14, 22, 3);
    }
  }
  ctx.fillStyle = 'rgba(6,40,52,0.85)';
  ctx.fillRect(0, 646, W, 74);
  for (let i = 0; i < 46; i++) {
    const x = (i * 89 + Math.sin(t / 900 + i) * 8) % W;
    ctx.fillStyle = `rgba(120,220,255,${0.10 + ((i * 3) % 7) / 40})`;
    ctx.fillRect(x, 660 + ((i * 13) % 46), 34, 3);
  }
}

function drawTable(ctx) {
  const felt = ctx.createLinearGradient(0, 190, 0, 560);
  felt.addColorStop(0, '#14532d');
  felt.addColorStop(1, '#0b3d2e');
  ctx.fillStyle = felt;
  roundRect(ctx, 196, 196, 888, 348, 36);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  roundRect(ctx, 196, 196, 888, 348, 36);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(247,234,208,0.25)';
  ctx.lineWidth = 2;
  roundRect(ctx, 214, 214, 852, 312, 28);
  ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      line = word;
      if (lines >= maxLines) return;
    } else {
      line = trial;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

export function drawCard(ctx, card, x, y, w, h, options = {}) {
  const suit = SUITS[card.suit];
  ctx.save();
  if (options.dim) ctx.globalAlpha = 0.55;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = options.lift ? 22 : 10;
  ctx.shadowOffsetY = options.lift ? 10 : 5;
  const face = ctx.createLinearGradient(x, y, x, y + h);
  face.addColorStop(0, '#fff7e0');
  face.addColorStop(1, '#f3dfae');
  ctx.fillStyle = face;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = options.selected ? 6 : 3;
  ctx.strokeStyle = options.selected ? '#ffffff' : suit.dark;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = suit.color;
  roundRect(ctx, x, y, w, h * 0.34, 14);
  ctx.fill();
  ctx.fillRect(x, y + h * 0.2, w, h * 0.14);
  drawSuitShape(ctx, card.suit, x + w / 2, y + h * 0.19, h * 0.115, 'rgba(255,255,255,0.92)');
  ctx.fillStyle = '#2a1a08';
  ctx.textAlign = 'center';
  const small = h < 150;
  ctx.font = `bold ${Math.round(w * (small ? 0.105 : 0.115))}px Georgia, serif`;
  wrapText(ctx, card.name, x + w / 2, y + h * (small ? 0.52 : 0.47), w - 10, w * 0.125, 2);
  if (!small) {
    ctx.font = `${Math.round(w * 0.085)}px Georgia, serif`;
    ctx.fillStyle = '#5a4322';
    wrapText(ctx, card.text, x + w / 2, y + h * 0.66, w - 16, w * 0.105, 3);
  }
  ctx.beginPath();
  ctx.arc(x + 20, y + 20, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#1d2450';
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = `bold ${Math.round(w * 0.16)}px Georgia, serif`;
  ctx.fillText(String(card.cost), x + 20, y + 28);
  if (card.kind === 'creature') {
    const atk = options.atk ?? card.atk;
    const hp = options.hp ?? card.hp;
    const r = small ? 17 : 21;
    const cy = y + h - r - 4;
    ctx.beginPath();
    ctx.arc(x + r + 4, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#b91c1c';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w - r - 4, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = hp < (options.maxHp ?? card.hp) ? '#b45309' : '#15803d';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(w * 0.17)}px Georgia, serif`;
    ctx.fillText(String(atk), x + r + 4, cy + 8);
    ctx.fillText(String(hp), x + w - r - 4, cy + 8);
    if (!small) {
      ctx.font = `bold ${Math.round(w * 0.07)}px Georgia, serif`;
      ctx.fillText('ATK', x + r + 4, cy - r - 4);
      ctx.fillText('HP', x + w - r - 4, cy - r - 4);
    }
  } else {
    ctx.fillStyle = suit.dark;
    ctx.font = `bold ${Math.round(w * 0.1)}px Georgia, serif`;
    ctx.fillText('SPELL', x + w / 2, y + h - 16);
  }
  if (options.frozen) {
    ctx.fillStyle = 'rgba(147,220,255,0.55)';
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.fillStyle = '#083344';
    ctx.font = `bold ${Math.round(w * 0.13)}px Georgia, serif`;
    ctx.fillText('FROZEN', x + w / 2, y + h / 2);
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(10,14,38,0.88)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 14, y + 26);
}

function lifePips(ctx, life, x, y) {
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = i < life ? '#ff5d8f' : 'rgba(255,255,255,0.18)';
    const px = x + (i % 10) * 15;
    const py = y + Math.floor(i / 10) * 16;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lanternPips(ctx, side, x, y) {
  for (let i = 0; i < Math.max(side.maxLanterns, 1); i++) {
    ctx.fillStyle = i < side.lanterns ? '#ffd94d' : 'rgba(255,255,255,0.18)';
    roundRect(ctx, x + i * 19, y, 14, 18, 6);
    ctx.fill();
  }
}

function drawSidePanel(ctx, game, side, x, y, title, crowns) {
  panel(ctx, x, y, 188, 150, title);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(`${Math.max(0, side.life)}`, x + 14, y + 66);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#f7ead0';
  ctx.fillText('LIFE', x + 62, y + 66);
  lifePips(ctx, Math.max(0, side.life), x + 20, y + 84);
  lanternPips(ctx, side, x + 14, y + 112);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Deck ${side.deck.length}  Crowns ${crowns}`, x + 14, y + 146);
}

function drawLanes(ctx, game, t) {
  for (let lane = 0; lane < 3; lane++) {
    const cx = LANE_X[lane];
    ctx.fillStyle = 'rgba(247,234,208,0.10)';
    roundRect(ctx, cx - 86, 214, 172, 312, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(247,234,208,0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, cx - 86, 214, 172, 312, 20);
    ctx.stroke();
    ctx.fillStyle = '#f7ead0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(LANES[lane].toUpperCase(), cx, 238);
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillStyle = 'rgba(255,217,77,0.85)';
    ctx.fillText('VS', cx, 382);
    const foeCard = game.foe.board[lane];
    const youCard = game.you.board[lane];
    if (foeCard) {
      drawCard(ctx, foeCard, cx - 62, 246, 124, 124, { atk: foeCard.atk, hp: foeCard.hp, maxHp: foeCard.maxHp, frozen: foeCard.frozen });
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.setLineDash([7, 7]);
      roundRect(ctx, cx - 62, 246, 124, 124, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (youCard) {
      const bob = Math.sin(t / 500 + lane) * 2;
      drawCard(ctx, youCard, cx - 62, 394 + bob, 124, 124, { atk: youCard.atk, hp: youCard.hp, maxHp: youCard.maxHp, frozen: youCard.frozen });
    } else {
      ctx.strokeStyle = game.selected >= 0 ? '#ffd94d' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = game.selected >= 0 ? 3 : 2;
      ctx.setLineDash([7, 7]);
      roundRect(ctx, cx - 62, 394, 124, 124, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      if (game.selected >= 0) {
        ctx.fillStyle = '#ffd94d';
        ctx.font = 'bold 16px Georgia, serif';
        ctx.fillText('PLAY HERE', cx, 462);
      }
    }
  }
}

function drawHands(ctx, game) {
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE BELL KEEPER - OPEN HAND', 640, 72);
  const foeHand = game.foe.hand;
  foeHand.forEach((id, i) => {
    const x = 640 - (foeHand.length * 108) / 2 + i * 108;
    drawCard(ctx, CARD_BY_ID[id], x, 80, 100, 112, {});
  });
  const hand = game.you.hand;
  hand.forEach((id, i) => {
    const card = CARD_BY_ID[id];
    const x = 640 - (hand.length * 142) / 2 + i * 142;
    const selected = game.selected === i;
    const y = selected ? 502 : 528;
    drawCard(ctx, card, x, y, CARD_W, 176, {
      selected,
      lift: selected,
      dim: card.cost > game.you.lanterns,
    });
    ctx.fillStyle = '#1d2450';
    ctx.beginPath();
    ctx.arc(x + CARD_W - 18, y + 18, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(String(i + 1), x + CARD_W - 18, y + 24);
  });
}

function drawHud(ctx, game) {
  drawSidePanel(ctx, game, game.foe, 1092, 196, 'BELL KEEPER', game.foeCrowns);
  drawSidePanel(ctx, game, game.you, 1092, 368, 'YOU', game.crowns);
  panel(ctx, 8, 196, 180, 196, 'COUNTER WHEEL');
  const rows = [
    ['ember', 'Ember beats Thorn'],
    ['thorn', 'Thorn beats Tide'],
    ['tide', 'Tide beats Ember'],
    ['star', 'Star is wild +1'],
  ];
  rows.forEach(([suit, label], i) => {
    drawSuitShape(ctx, suit, 32, 244 + i * 34, 11, SUITS[suit].color);
    ctx.fillStyle = '#f7ead0';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 52, 249 + i * 34);
  });
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Turn ${game.turn}`, 22, 392 - 6);
  panel(ctx, 8, 404, 180, 140, 'CHAIN');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(game.chainCount > 0 ? `x${game.chainCount}` : '-', 22, 472);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '13px Georgia, serif';
  wrapText(ctx, 'Same suit in a row grows each next card.', 22, 496, 152, 17, 3);
  ctx.fillStyle = 'rgba(10,14,38,0.88)';
  roundRect(ctx, 300, 8, 680, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.intent, 640, 34);
  ctx.fillStyle = 'rgba(10,14,38,0.85)';
  roundRect(ctx, 1092, 530, 180, 176, 16);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  roundRect(ctx, 1092, 530, 180, 176, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('BATTLE LOG', 1106, 556);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '12.5px Georgia, serif';
  game.log.slice(0, 4).forEach((line, i) => {
    wrapText(ctx, line, 1106, 580 + i * 32, 154, 15, 2);
  });
  const endReady = game.phase === 'you' && !game.winner;
  ctx.fillStyle = endReady ? '#b91c1c' : 'rgba(90,90,90,0.8)';
  roundRect(ctx, 24, 560, 148, 64, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  roundRect(ctx, 24, 560, 148, 64, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('END TURN', 98, 600);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Enter', 98, 620);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click card, then lane', 98, 648);
  ctx.fillText('Keys 1-7, Q W E', 98, 668);
}

function drawFloats(ctx, game, t) {
  game.floats.forEach((f, i) => {
    const x = LANE_X[f.lane];
    const y = (f.side === 'foe' ? 240 : 388) - (i % 2) * 8;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.strokeText(f.text, x, y);
    ctx.fillStyle = '#ffdf6b';
    ctx.fillText(f.text, x, y);
  });
}

export function drawBattle(ctx, game, t) {
  drawBackdrop(ctx, t);
  drawTable(ctx);
  drawLanes(ctx, game, t);
  drawHands(ctx, game);
  drawHud(ctx, game);
  drawFloats(ctx, game, t);
}

export function drawTitle(ctx, game, t) {
  drawBattle(ctx, game, t);
  ctx.fillStyle = 'rgba(8,10,30,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.shadowColor = 'rgba(255,122,47,0.8)';
  ctx.shadowBlur = 34;
  ctx.fillText('LANTERNFALL', 640, 168);
  ctx.fillText('DUEL', 640, 262);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f7ead0';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('Outplay the Bell Keeper across three shrine lanes.', 640, 312);
  const fan = ['ember-dragon', 'drowned-bell', 'night-orchid', 'comet-dancer'];
  fan.forEach((id, i) => {
    ctx.save();
    ctx.translate(640 + (i - 1.5) * 150, 470);
    ctx.rotate((i - 1.5) * 0.09);
    drawCard(ctx, CARD_BY_ID[id], -66, -92, CARD_W, CARD_H, { lift: true });
    ctx.restore();
  });
  ctx.fillStyle = 'rgba(10,14,38,0.92)';
  roundRect(ctx, 330, 592, 620, 104, 18);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  roundRect(ctx, 330, 592, 620, 104, 18);
  ctx.stroke();
  ctx.fillStyle = '#f7ead0';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Counter the suit, chain the same suit, guard the lane.', 640, 630);
  ctx.fillText('First to ring the other bell down from 20 life wins.', 640, 658);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('CLICK OR PRESS ENTER TO DUEL', 640, 690);
}

export function drawEnd(ctx, game, t, won) {
  drawBattle(ctx, game, t);
  ctx.fillStyle = won ? 'rgba(60,40,0,0.62)' : 'rgba(10,10,40,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffd94d' : '#a5c8ff';
  ctx.font = 'bold 104px Georgia, serif';
  ctx.shadowColor = won ? 'rgba(255,180,0,0.9)' : 'rgba(80,120,255,0.8)';
  ctx.shadowBlur = 36;
  ctx.fillText(won ? 'VICTORY' : 'DEFEAT', 640, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = '30px Georgia, serif';
  ctx.fillText(
    won ? 'The great bell rings for you. The market erupts.' : 'The Bell Keeper keeps the lanterns tonight.',
    640,
    310,
  );
  ctx.fillStyle = 'rgba(10,14,38,0.94)';
  roundRect(ctx, 390, 350, 500, 190, 20);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  roundRect(ctx, 390, 350, 500, 190, 20);
  ctx.stroke();
  ctx.fillStyle = '#f7ead0';
  ctx.font = '24px Georgia, serif';
  ctx.fillText(`Final life:  You ${Math.max(0, game.you.life)}  -  Keeper ${Math.max(0, game.foe.life)}`, 640, 408);
  ctx.fillText(`Crowns taken:  ${game.crowns}  -  ${game.foeCrowns}`, 640, 452);
  ctx.fillText(`Turns played:  ${game.turn}`, 640, 496);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('PRESS R OR CLICK TO DUEL AGAIN', 640, 606);
}
