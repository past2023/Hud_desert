(function(){
'use strict';

// ═══════════════════════════════════════════════════════════════
// CANVAS & CONSTANTS
// ═══════════════════════════════════════════════════════════════
const canvas = document.getElementById('c');
const g = canvas.getContext('2d');
const VW = 960, VH = 540;

// ═══════════════════════════════════════════════════════════════
// EASING FUNCTIONS
// ═══════════════════════════════════════════════════════════════
const ease = {
  out: t => 1 - Math.pow(1 - t, 3),
  inOut: t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2,
  outBack: t => { const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); },
  outElastic: t => { if(t===0||t===1) return t; return Math.pow(2,-10*t)*Math.sin((t*10-0.75)*(2*Math.PI)/3)+1; },
  outBounce: t => { const n1=7.5625,d1=2.75; if(t<1/d1) return n1*t*t; else if(t<2/d1) return n1*(t-=1.5/d1)*t+0.75; else if(t<2.5/d1) return n1*(t-=2.25/d1)*t+0.9375; else return n1*(t-=2.625/d1)*t+0.984375; },
  spring: t => 1 - Math.cos(t * Math.PI * 0.5) * Math.exp(-t * 6),
};
function lerp(a,b,t){ return a + (b - a) * t; }
function clamp(v,mn,mx){ return Math.max(mn, Math.min(mx, v)); }

// ═══════════════════════════════════════════════════════════════
// COLOR UTILITIES
// ═══════════════════════════════════════════════════════════════
function hexToRgb(hex){
  const r = parseInt(hex.slice(1,3),16);
  const gr = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return {r,g:gr,b};
}
function rgbStr(r,gc,b,a){ return a!==undefined ? `rgba(${r|0},${gc|0},${b|0},${a})` : `rgb(${r|0},${gc|0},${b|0})`; }
function colorWithAlpha(hex, a){ const c=hexToRgb(hex); return rgbStr(c.r,c.g,c.b,a); }

// ═══════════════════════════════════════════════════════════════
// PARTICLE SYSTEM
// ═══════════════════════════════════════════════════════════════
const particles = [];
function spawnParticles(x, y, color, count, opts={}){
  for(let i=0; i<count; i++){
    const angle = (opts.angle || 0) + (Math.random()-0.5) * (opts.spread || Math.PI*2);
    const speed = (opts.speed || 80) * (0.5 + Math.random());
    particles.push({
      x, y,
      vx: Math.cos(angle)*speed,
      vy: Math.sin(angle)*speed,
      life: (opts.life || 0.6) * (0.5 + Math.random()*0.5),
      maxLife: opts.life || 0.6,
      size: (opts.size || 3) * (0.5 + Math.random()),
      color,
      gravity: opts.gravity || 0,
      glow: opts.glow || false,
    });
  }
}
function updateParticles(dt){
  for(let i = particles.length-1; i >= 0; i--){
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.life -= dt;
    if(p.life <= 0) particles.splice(i, 1);
  }
}
function drawParticles(){
  for(const p of particles){
    const alpha = clamp(p.life / p.maxLife, 0, 1);
    const size = p.size * alpha;
    if(p.glow){
      g.save();
      g.globalAlpha = alpha * 0.3;
      g.fillStyle = p.color;
      g.shadowColor = p.color;
      g.shadowBlur = size * 4;
      g.fillRect(p.x - size*1.5, p.y - size*1.5, size*3, size*3);
      g.restore();
    }
    g.globalAlpha = alpha;
    g.fillStyle = p.color;
    g.fillRect(Math.round(p.x - size/2), Math.round(p.y - size/2), Math.ceil(size), Math.ceil(size));
  }
  g.globalAlpha = 1;
}

// ═══════════════════════════════════════════════════════════════
// ANIMATION SYSTEM
// ═══════════════════════════════════════════════════════════════
const tweens = [];
function tween(obj, props, duration, easeFn, onDone){
  const start = {};
  for(const k in props) start[k] = obj[k] || 0;
  const tw = { obj, start, end: props, duration, easeFn: easeFn || ease.out, elapsed: 0, onDone };
  tweens.push(tw);
  return tw;
}
function updateTweens(dt){
  for(let i = tweens.length-1; i >= 0; i--){
    const tw = tweens[i];
    tw.elapsed += dt;
    const t = clamp(tw.elapsed / tw.duration, 0, 1);
    const et = tw.easeFn(t);
    for(const k in tw.end){
      tw.obj[k] = lerp(tw.start[k], tw.end[k], et);
    }
    if(t >= 1){
      tweens.splice(i, 1);
      if(tw.onDone) tw.onDone();
    }
  }
}

// ═══════════════════════════════════════════════════════════════
// ANIMATED VALUES (smooth bar transitions, etc.)
// ═══════════════════════════════════════════════════════════════
class AnimVal {
  constructor(val, speed=8){ this.current = val; this.target = val; this.speed = speed; this.ghost = val; this.ghostSpeed = 2; }
  set(v){ this.target = v; }
  update(dt){
    this.current = lerp(this.current, this.target, 1 - Math.exp(-this.speed * dt));
    this.ghost = lerp(this.ghost, this.target, 1 - Math.exp(-this.ghostSpeed * dt));
  }
  get v(){ return this.current; }
}

// ═══════════════════════════════════════════════════════════════
// TEXT RENDERING
// ═══════════════════════════════════════════════════════════════
function textFont(size, bold, family){
  const w = bold !== false ? 'bold ' : '';
  const fam = family || '"Rajdhani","Orbitron",sans-serif';
  return w + Math.round(size) + 'px ' + fam;
}
function textPixel(size, bold){
  const w = bold !== false ? 'bold ' : '';
  return w + Math.round(size * 0.65) + 'px "Press Start 2P","Courier New",monospace';
}
function drawText(str, x, y, size, color, align, opts={}){
  g.font = textFont(size, opts.bold, opts.family);
  g.textAlign = align || 'left';
  g.textBaseline = opts.baseline || 'alphabetic';
  if(opts.shadow !== false){
    g.fillStyle = colorWithAlpha(opts.shadowColor || '#000000', opts.shadowAlpha || 0.8);
    const sd = opts.shadowDist || 2;
    g.fillText(str, x + sd, y + sd);
  }
  if(opts.glow){
    g.save();
    g.shadowColor = opts.glowColor || color;
    g.shadowBlur = opts.glowSize || 8;
    g.fillStyle = color;
    g.fillText(str, x, y);
    g.restore();
  }
  g.fillStyle = color || '#fff';
  g.fillText(str, x, y);
  if(opts.stroke){
    g.strokeStyle = opts.strokeColor || '#000';
    g.lineWidth = opts.strokeWidth || 2;
    g.strokeText(str, x, y);
  }
}
function drawTextPixel(str, x, y, size, color, align, opts={}){
  g.font = textPixel(size, opts.bold);
  g.textAlign = align || 'left';
  g.textBaseline = opts.baseline || 'alphabetic';
  if(opts.shadow !== false){
    g.fillStyle = '#000';
    g.fillText(str, x+2, y+2);
  }
  if(opts.glow){
    g.save();
    g.shadowColor = opts.glowColor || color;
    g.shadowBlur = opts.glowSize || 6;
    g.fillStyle = color;
    g.fillText(str, x, y);
    g.restore();
  }
  g.fillStyle = color || '#fff';
  g.fillText(str, x, y);
}

// ═══════════════════════════════════════════════════════════════
// MODERN PANEL RENDERING
// ═══════════════════════════════════════════════════════════════
function drawPanel(x, y, w, h, opts={}){
  const accent = opts.accent || '#00e5ff';
  const bg = opts.bg || 'rgba(8,12,22,0.88)';
  const borderAlpha = opts.borderAlpha || 0.35;
  const cornerCut = opts.cornerCut || 10;
  const glow = opts.glow || false;

  g.save();

  // Panel background with gradient
  g.beginPath();
  g.moveTo(x + cornerCut, y);
  g.lineTo(x + w - cornerCut, y);
  g.lineTo(x + w, y + cornerCut);
  g.lineTo(x + w, y + h - cornerCut);
  g.lineTo(x + w - cornerCut, y + h);
  g.lineTo(x + cornerCut, y + h);
  g.lineTo(x, y + h - cornerCut);
  g.lineTo(x, y + cornerCut);
  g.closePath();

  // Background fill
  const bgGrad = g.createLinearGradient(x, y, x, y + h);
  bgGrad.addColorStop(0, 'rgba(20,30,48,0.92)');
  bgGrad.addColorStop(0.5, 'rgba(8,14,26,0.88)');
  bgGrad.addColorStop(1, 'rgba(12,18,32,0.92)');
  g.fillStyle = bgGrad;
  g.fill();

  // Inner subtle scanlines
  g.save();
  g.clip();
  g.globalAlpha = 0.03;
  g.fillStyle = '#ffffff';
  for(let sy = y; sy < y + h; sy += 3) g.fillRect(x, sy, w, 1);
  g.restore();

  // Border glow
  if(glow){
    g.shadowColor = accent;
    g.shadowBlur = 12;
  }
  g.strokeStyle = colorWithAlpha(accent, borderAlpha);
  g.lineWidth = 1.5;
  g.stroke();
  g.shadowBlur = 0;

  // Corner accents
  const cLen = opts.cornerLen || 14;
  g.strokeStyle = accent;
  g.lineWidth = 2;
  g.globalAlpha = 0.7;
  // Top-left
  g.beginPath(); g.moveTo(x+1, y+cLen); g.lineTo(x+1, y+1); g.lineTo(x+cLen, y+1); g.stroke();
  // Top-right
  g.beginPath(); g.moveTo(x+w-cLen, y+1); g.lineTo(x+w-1, y+1); g.lineTo(x+w-1, y+cLen); g.stroke();
  // Bottom-left
  g.beginPath(); g.moveTo(x+1, y+h-cLen); g.lineTo(x+1, y+h-1); g.lineTo(x+cLen, y+h-1); g.stroke();
  // Bottom-right
  g.beginPath(); g.moveTo(x+w-cLen, y+h-1); g.lineTo(x+w-1, y+h-1); g.lineTo(x+w-1, y+h-cLen); g.stroke();

  // Top edge highlight
  g.globalAlpha = 0.15;
  g.fillStyle = '#ffffff';
  g.fillRect(x + cornerCut + 2, y + 1, w - cornerCut*2 - 4, 1);

  g.restore();
}

// ═══════════════════════════════════════════════════════════════
// MODERN ICONS (improved pixel art)
// ═══════════════════════════════════════════════════════════════
function drawIconHeart(x, y, size, filled, opts={}){
  const s = size / 16;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(s, s);

  const color = filled ? (opts.color || '#ff2d55') : 'rgba(80,90,110,0.35)';
  const highlight = filled ? '#ff7088' : 'rgba(120,130,150,0.2)';
  const dark = filled ? '#aa1a35' : 'rgba(50,60,80,0.3)';

  if(filled && opts.glow){
    g.shadowColor = color;
    g.shadowBlur = 8;
  }

  // Heart shape - pixel art
  g.fillStyle = color;
  g.fillRect(2,2,4,2); g.fillRect(10,2,4,2);
  g.fillRect(1,4,6,2); g.fillRect(9,4,6,2);
  g.fillRect(0,6,16,4);
  g.fillRect(1,10,14,2);
  g.fillRect(2,12,12,1);
  g.fillRect(3,13,10,1);
  g.fillRect(4,14,8,1);
  g.fillRect(6,15,4,1);

  // Highlight
  g.fillStyle = highlight;
  g.fillRect(3,4,2,3);
  g.fillRect(2,5,1,2);

  // Dark edge
  g.fillStyle = dark;
  g.fillRect(7,12,2,2);
  g.fillRect(6,14,4,1);

  g.restore();
}

function drawIconShield(x, y, size, value, maxValue){
  const s = size / 20;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(s, s);

  const ratio = maxValue > 0 ? clamp(value/maxValue, 0, 1) : 0;
  const color = ratio > 0.5 ? '#00e5ff' : ratio > 0.25 ? '#ffa500' : '#ff2d55';

  // Shield outline
  g.fillStyle = 'rgba(0,229,255,0.15)';
  g.fillRect(3,0,14,2); g.fillRect(1,2,18,2);
  g.fillRect(0,4,20,10); g.fillRect(1,14,18,2);
  g.fillRect(3,16,14,2); g.fillRect(5,18,10,1); g.fillRect(7,19,6,1);

  // Fill based on value
  g.fillStyle = colorWithAlpha(color, 0.7);
  const fillH = Math.round(14 * ratio);
  g.fillRect(3, 19-fillH, 14, fillH);

  // Highlight
  g.fillStyle = 'rgba(255,255,255,0.2)';
  g.fillRect(4,2,2,14);

  g.restore();
}

function drawIconSkull(x, y, size){
  const s = size / 16;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(s, s);

  g.fillStyle = '#e8e8e8';
  g.fillRect(3,0,10,2); g.fillRect(1,2,14,2); g.fillRect(0,4,16,6);
  g.fillRect(1,10,14,2); g.fillRect(2,12,12,2);
  // Eyes
  g.fillStyle = '#ff2d55';
  g.fillRect(3,5,4,4); g.fillRect(9,5,4,4);
  // Nose
  g.fillStyle = '#333';
  g.fillRect(7,9,2,2);
  // Teeth
  g.fillStyle = '#ccc';
  g.fillRect(3,13,2,2); g.fillRect(7,13,2,2); g.fillRect(11,13,2,2);

  g.restore();
}

function drawIconStar(x, y, size, color, filled){
  const s = size / 16;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(s, s);
  g.fillStyle = filled ? color : colorWithAlpha(color, 0.2);

  // Star shape
  g.fillRect(7,0,2,2); g.fillRect(6,2,4,2);
  g.fillRect(5,4,6,1); g.fillRect(0,5,16,2);
  g.fillRect(2,7,12,2); g.fillRect(3,9,10,2);
  g.fillRect(4,11,3,2); g.fillRect(9,11,3,2);
  g.fillRect(3,13,3,2); g.fillRect(10,13,3,2);

  if(filled){
    g.fillStyle = 'rgba(255,255,255,0.4)';
    g.fillRect(7,2,2,3); g.fillRect(6,5,2,2);
  }
  g.restore();
}

function drawIconCoin(x, y, size, opts={}){
  const s = size / 16;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(s, s);

  if(opts.glow){
    g.shadowColor = '#ffd700';
    g.shadowBlur = 6;
  }

  // Outer ring
  g.fillStyle = '#8a6a10';
  g.fillRect(4,0,8,1); g.fillRect(2,1,12,1); g.fillRect(1,2,14,1);
  g.fillRect(0,3,16,10); g.fillRect(1,13,14,1); g.fillRect(2,14,12,1); g.fillRect(4,15,8,1);

  // Main body
  g.fillStyle = '#d7a719';
  g.fillRect(4,1,8,1); g.fillRect(2,2,12,1); g.fillRect(1,3,14,10);
  g.fillRect(2,13,12,1); g.fillRect(4,14,8,1);

  // Gold center
  g.fillStyle = '#ffd700';
  g.fillRect(3,3,10,10);

  // Dollar/Value symbol
  g.fillStyle = '#b8860b';
  g.fillRect(6,4,4,1); g.fillRect(5,5,2,2); g.fillRect(6,7,4,1);
  g.fillRect(9,8,2,2); g.fillRect(6,10,4,1);
  g.fillRect(7,4,1,8);

  // Shine
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.fillRect(3,3,3,4); g.fillRect(4,2,2,2);

  g.restore();
}

function drawIconWeapon(x, y, type, color, opts={}){
  g.save();
  g.translate(Math.round(x), Math.round(y));

  if(opts.glow){
    g.shadowColor = color;
    g.shadowBlur = 6;
  }

  const body = '#d0d8e0';
  const dark = '#556070';
  const accent = color;

  if(type === 'pistol'){
    g.fillStyle = body; g.fillRect(4,2,14,5);
    g.fillStyle = accent; g.fillRect(16,1,7,3);
    g.fillStyle = dark; g.fillRect(7,7,5,6); g.fillRect(6,10,4,3);
    g.fillStyle = '#3a4550'; g.fillRect(8,11,3,2);
  } else if(type === 'mg'){
    g.fillStyle = body; g.fillRect(2,3,18,5);
    g.fillStyle = accent; g.fillRect(18,1,10,3); g.fillRect(18,7,10,2);
    g.fillStyle = dark; g.fillRect(6,8,5,5); g.fillRect(14,8,3,4);
    g.fillStyle = '#888'; g.fillRect(20,4,6,1); // barrel lines
    g.fillStyle = '#3a4550'; g.fillRect(7,11,3,2);
  } else if(type === 'spread'){
    g.fillStyle = body; g.fillRect(2,4,14,4);
    g.fillStyle = accent; g.fillRect(14,1,10,2); g.fillRect(14,5,12,2); g.fillRect(14,9,10,2);
    g.fillStyle = dark; g.fillRect(5,8,5,5);
    g.fillStyle = '#3a4550'; g.fillRect(6,11,3,2);
  } else if(type === 'rocket'){
    g.fillStyle = body; g.fillRect(2,4,18,5);
    g.fillStyle = accent; g.fillRect(18,2,8,9);
    g.fillStyle = '#ff4444'; g.fillRect(20,5,4,3); // warhead
    g.fillStyle = dark; g.fillRect(5,9,5,4);
    g.fillStyle = '#3a4550'; g.fillRect(6,11,3,2);
  } else if(type === 'flame'){
    g.fillStyle = body; g.fillRect(2,4,16,5);
    g.fillStyle = '#556070'; g.fillRect(4,9,5,4);
    g.fillStyle = accent; g.fillRect(18,2,6,9); g.fillRect(24,3,4,7);
    g.fillStyle = '#ff4400'; g.fillRect(28,4,3,5);
    g.fillStyle = '#ffaa00'; g.fillRect(26,5,2,3);
    g.fillStyle = '#3a4550'; g.fillRect(5,11,3,2);
  } else if(type === 'grenades'){
    g.fillStyle = body; g.fillRect(7,0,6,3); g.fillRect(11,1,4,3);
    g.fillStyle = accent; g.fillRect(3,4,14,12);
    g.fillStyle = '#3a5530'; g.fillRect(5,6,10,8);
    g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(6,5,3,8);
    g.fillStyle = '#222'; g.fillRect(8,0,2,4);
  } else if(type === 'homing'){
    g.fillStyle = body; g.fillRect(2,4,18,5);
    g.fillStyle = accent; g.fillRect(18,2,8,9);
    g.fillStyle = '#ff00ff'; g.fillRect(22,0,4,3); g.fillRect(22,10,4,3);
    g.fillStyle = dark; g.fillRect(5,9,5,4);
    g.fillStyle = '#3a4550'; g.fillRect(6,11,3,2);
    // Targeting reticle
    g.strokeStyle = accent; g.lineWidth = 1; g.globalAlpha = 0.5;
    g.beginPath(); g.arc(24, 6, 5, 0, Math.PI*2); g.stroke();
    g.globalAlpha = 1;
  } else if(type === 'cannon'){
    g.fillStyle = '#556b2f'; g.fillRect(0,3,22,6);
    g.fillStyle = accent; g.fillRect(20,1,12,10);
    g.fillStyle = '#3a4520'; g.fillRect(4,9,6,5); g.fillRect(16,9,6,5);
  }

  g.restore();
}

function drawIconGrenade(x, y, color, opts={}){
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if(opts.glow){ g.shadowColor = color; g.shadowBlur = 5; }

  g.fillStyle = '#c8ccd0'; g.fillRect(6,0,5,3); g.fillRect(10,1,4,3);
  g.fillStyle = color; g.fillRect(3,4,12,12);
  g.fillStyle = '#2a4520'; g.fillRect(5,6,8,8);
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(5,5,3,8);
  g.fillStyle = '#444'; g.fillRect(7,0,2,4);
  g.restore();
}

function drawIconJetpack(x, y, color){
  g.save();
  g.translate(Math.round(x), Math.round(y));

  g.fillStyle = '#556070'; g.fillRect(2,0,12,16);
  g.fillStyle = color; g.fillRect(3,1,10,14);
  g.fillStyle = '#334050'; g.fillRect(4,2,8,5);
  g.fillStyle = '#ff6600'; g.fillRect(4,12,3,4); g.fillRect(9,12,3,4);
  g.fillStyle = '#ffaa00'; g.fillRect(5,14,1,2); g.fillRect(10,14,1,2);
  g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(4,2,2,4);

  g.restore();
}

function drawIconScore(x, y, size){
  const s = size / 16;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(s, s);

  // Diamond/gem shape
  g.fillStyle = '#1a4a7a';
  g.fillRect(5,0,6,2); g.fillRect(3,2,10,2); g.fillRect(1,4,14,4);
  g.fillRect(3,8,10,2); g.fillRect(5,10,6,2); g.fillRect(6,12,4,2);

  g.fillStyle = '#31a6ff';
  g.fillRect(5,1,6,1); g.fillRect(3,3,10,1); g.fillRect(2,4,12,4);
  g.fillRect(3,8,10,1); g.fillRect(5,9,6,2);

  g.fillStyle = '#8ae0ff';
  g.fillRect(5,3,3,4); g.fillRect(9,5,2,3);

  g.fillStyle = '#0b2844';
  g.fillRect(8,8,3,3);

  g.restore();
}

function drawIconCompanion(x, y){
  g.save();
  g.translate(Math.round(x), Math.round(y));

  // Robot head
  g.fillStyle = '#2a2e3a'; g.fillRect(2,0,16,4);
  g.fillStyle = '#3a4050'; g.fillRect(0,4,20,14);
  g.fillStyle = '#4a5060'; g.fillRect(2,5,16,12);

  // Eyes (glowing)
  g.fillStyle = '#00ff88';
  g.shadowColor = '#00ff88'; g.shadowBlur = 4;
  g.fillRect(4,8,4,4); g.fillRect(12,8,4,4);
  g.shadowBlur = 0;

  // Antenna
  g.fillStyle = '#888'; g.fillRect(9,0,2,2);
  g.fillStyle = '#ff4444'; g.fillRect(8,-2,4,2);

  g.restore();
}

// ═══════════════════════════════════════════════════════════════
// MODERN BARS
// ═══════════════════════════════════════════════════════════════
function drawHealthBar(x, y, w, h, current, max, ghost, opts={}){
  const ratio = max > 0 ? clamp(current/max, 0, 1) : 0;
  const ghostRatio = max > 0 ? clamp(ghost/max, 0, 1) : 0;

  g.save();

  // Background
  g.fillStyle = 'rgba(5,8,15,0.7)';
  g.fillRect(x-1, y-1, w+2, h+2);

  // Ghost bar (damage preview)
  if(ghostRatio > ratio){
    g.fillStyle = 'rgba(255,60,60,0.4)';
    g.fillRect(x, y, w * ghostRatio, h);
  }

  // Main bar with gradient
  if(ratio > 0){
    const barColor = ratio > 0.5 ? '#39ff14' : ratio > 0.25 ? '#ffa500' : '#ff2d55';
    const barGrad = g.createLinearGradient(x, y, x, y + h);
    barGrad.addColorStop(0, colorWithAlpha(barColor, 0.9));
    barGrad.addColorStop(0.5, barColor);
    barGrad.addColorStop(1, colorWithAlpha(barColor, 0.7));
    g.fillStyle = barGrad;
    g.fillRect(x, y, w * ratio, h);

    // Shine
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.fillRect(x, y, w * ratio, 2);

    // Glow at tip
    if(opts.glow !== false){
      const tipX = x + w * ratio;
      g.fillStyle = colorWithAlpha(barColor, 0.6);
      g.fillRect(tipX - 2, y, 4, h);
    }
  }

  // Segments
  if(opts.segments){
    const segs = opts.segments;
    g.fillStyle = 'rgba(0,0,0,0.3)';
    for(let i = 1; i < segs; i++){
      const sx = x + (w / segs) * i;
      g.fillRect(Math.round(sx), y, 1, h);
    }
  }

  // Border
  g.strokeStyle = opts.borderColor || 'rgba(255,255,255,0.2)';
  g.lineWidth = 1;
  g.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);

  g.restore();
}

function drawAmmoArc(cx, cy, radius, current, max, color){
  const ratio = max > 0 ? clamp(current/max, 0, 1) : 0;
  const startAngle = -Math.PI * 0.75;
  const endAngle = Math.PI * 0.75;
  const range = endAngle - startAngle;

  g.save();

  // Background arc
  g.beginPath();
  g.arc(cx, cy, radius, startAngle, endAngle);
  g.strokeStyle = 'rgba(255,255,255,0.08)';
  g.lineWidth = 4;
  g.stroke();

  // Active arc
  if(ratio > 0){
    g.beginPath();
    g.arc(cx, cy, radius, startAngle, startAngle + range * ratio);
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.shadowColor = color;
    g.shadowBlur = 6;
    g.stroke();
    g.shadowBlur = 0;
  }

  // Tick marks
  const ticks = 10;
  for(let i = 0; i <= ticks; i++){
    const a = startAngle + (range / ticks) * i;
    const active = i / ticks <= ratio;
    const inner = radius - 7;
    const outer = radius - 3;
    g.beginPath();
    g.moveTo(cx + Math.cos(a)*inner, cy + Math.sin(a)*inner);
    g.lineTo(cx + Math.cos(a)*outer, cy + Math.sin(a)*outer);
    g.strokeStyle = active ? colorWithAlpha(color, 0.6) : 'rgba(255,255,255,0.1)';
    g.lineWidth = 1.5;
    g.stroke();
  }

  g.restore();
}

function drawSegmentedBarModern(x, y, w, h, value, max, color, opts={}){
  const ratio = max > 0 ? clamp(value/max, 0, 1) : 0;
  const segments = opts.segments || 20;
  const gap = opts.gap || 1.5;

  g.save();

  // Background
  g.fillStyle = 'rgba(5,8,15,0.6)';
  g.fillRect(x, y, w, h);

  const segW = (w - gap * (segments - 1)) / segments;
  for(let i = 0; i < segments; i++){
    const sx = x + i * (segW + gap);
    const active = (i + 0.5) / segments <= ratio;
    if(active){
      const segGrad = g.createLinearGradient(sx, y, sx, y + h);
      segGrad.addColorStop(0, colorWithAlpha(color, 0.95));
      segGrad.addColorStop(1, colorWithAlpha(color, 0.6));
      g.fillStyle = segGrad;
      g.fillRect(sx, y, segW, h);
      // Top shine
      g.fillStyle = 'rgba(255,255,255,0.3)';
      g.fillRect(sx, y, segW, 1);
    } else {
      g.fillStyle = 'rgba(60,70,90,0.2)';
      g.fillRect(sx, y, segW, h);
    }
  }

  // Border
  g.strokeStyle = 'rgba(255,255,255,0.1)';
  g.lineWidth = 1;
  g.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);

  g.restore();
}

// ═══════════════════════════════════════════════════════════════
// BACKGROUND (desert scene with parallax)
// ═══════════════════════════════════════════════════════════════
const ambientParticles = [];
for(let i = 0; i < 30; i++){
  ambientParticles.push({
    x: Math.random() * VW,
    y: Math.random() * VH,
    vx: (Math.random() - 0.5) * 15,
    vy: -Math.random() * 8 - 2,
    size: Math.random() * 2 + 0.5,
    alpha: Math.random() * 0.3 + 0.1,
    phase: Math.random() * Math.PI * 2,
  });
}

function drawBackground(time){
  // Sky gradient
  const skyGrad = g.createLinearGradient(0, 0, 0, VH);
  skyGrad.addColorStop(0, '#0a0520');
  skyGrad.addColorStop(0.2, '#1a0a2e');
  skyGrad.addColorStop(0.4, '#2d1b4e');
  skyGrad.addColorStop(0.65, '#4a2040');
  skyGrad.addColorStop(0.8, '#8b4513');
  skyGrad.addColorStop(1, '#d2691e');
  g.fillStyle = skyGrad;
  g.fillRect(0, 0, VW, VH);

  // Moon
  g.save();
  g.fillStyle = '#fffde8';
  g.shadowColor = '#fffde8';
  g.shadowBlur = 30;
  g.beginPath(); g.arc(VW - 120, 80, 28, 0, Math.PI*2); g.fill();
  g.shadowBlur = 0;
  // Moon craters
  g.fillStyle = 'rgba(200,190,160,0.4)';
  g.beginPath(); g.arc(VW - 128, 75, 5, 0, Math.PI*2); g.fill();
  g.beginPath(); g.arc(VW - 112, 88, 4, 0, Math.PI*2); g.fill();
  g.beginPath(); g.arc(VW - 118, 70, 3, 0, Math.PI*2); g.fill();
  g.restore();

  // Stars
  for(let i = 0; i < 50; i++){
    const sx = (i * 137.3 + time * 1.5) % VW;
    const sy = (i * 89.7) % (VH * 0.45);
    const twinkle = 0.2 + Math.sin(time * (2 + i * 0.3) + i * 2.3) * 0.5;
    g.globalAlpha = Math.max(0, twinkle);
    const starSize = i % 5 === 0 ? 2 : 1;
    g.fillStyle = i % 7 === 0 ? '#ffeedd' : '#ffffff';
    g.fillRect(Math.round(sx), Math.round(sy), starSize, starSize);
    // Cross sparkle on bright stars
    if(i % 9 === 0 && twinkle > 0.5){
      g.fillStyle = 'rgba(255,255,255,0.4)';
      g.fillRect(sx - 2, sy, 5, 1);
      g.fillRect(sx, sy - 2, 1, 5);
    }
  }
  g.globalAlpha = 1;

  // Distant mountains
  g.fillStyle = 'rgba(40,20,50,0.8)';
  g.beginPath();
  g.moveTo(0, VH * 0.6);
  for(let x = 0; x <= VW; x += 30){
    const h = Math.sin(x * 0.008 + 1) * 40 + Math.sin(x * 0.015) * 25;
    g.lineTo(x, VH * 0.55 - h);
  }
  g.lineTo(VW, VH); g.lineTo(0, VH);
  g.fill();

  // Mid mountains
  g.fillStyle = 'rgba(60,30,20,0.7)';
  g.beginPath();
  g.moveTo(0, VH * 0.7);
  for(let x = 0; x <= VW; x += 20){
    const h = Math.sin(x * 0.012 + 2.5) * 30 + Math.sin(x * 0.025 + 1) * 20;
    g.lineTo(x, VH * 0.65 - h);
  }
  g.lineTo(VW, VH); g.lineTo(0, VH);
  g.fill();

  // Sand dunes
  const duneGrad = g.createLinearGradient(0, VH*0.75, 0, VH);
  duneGrad.addColorStop(0, '#c4873a');
  duneGrad.addColorStop(0.5, '#a06a2a');
  duneGrad.addColorStop(1, '#7a4a1a');
  g.fillStyle = duneGrad;
  g.beginPath();
  g.moveTo(0, VH * 0.8);
  for(let x = 0; x <= VW; x += 15){
    const h = Math.sin(x * 0.01 + time * 0.3) * 15 + Math.sin(x * 0.02) * 10;
    g.lineTo(x, VH * 0.78 - h);
  }
  g.lineTo(VW, VH); g.lineTo(0, VH);
  g.fill();

  // Ground detail
  g.fillStyle = 'rgba(80,50,20,0.3)';
  for(let i = 0; i < 20; i++){
    const bx = (i * 97 + time * 5) % VW;
    const by = VH * 0.85 + (i % 5) * 12;
    g.fillRect(bx, by, 2 + i%3, 1);
  }

  // Ambient dust/firefly particles
  for(const p of ambientParticles){
    p.x += p.vx * (1/60);
    p.y += p.vy * (1/60);
    if(p.y < -10) { p.y = VH + 5; p.x = Math.random() * VW; }
    if(p.x < -10) p.x = VW + 5;
    if(p.x > VW + 10) p.x = -5;

    const flicker = 0.5 + Math.sin(time * 3 + p.phase) * 0.5;
    g.globalAlpha = p.alpha * flicker;
    g.fillStyle = p.y < VH * 0.5 ? '#88ccff' : '#ffcc66';
    g.fillRect(Math.round(p.x), Math.round(p.y), Math.ceil(p.size), Math.ceil(p.size));

    // Glow on larger particles
    if(p.size > 1.2){
      g.globalAlpha = p.alpha * flicker * 0.3;
      g.shadowColor = p.y < VH * 0.5 ? '#88ccff' : '#ffcc66';
      g.shadowBlur = 4;
      g.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, Math.ceil(p.size) + 2, Math.ceil(p.size) + 2);
      g.shadowBlur = 0;
    }
  }
  g.globalAlpha = 1;

  // Vignette
  g.save();
  const vig = g.createRadialGradient(VW/2, VH/2, VH * 0.35, VW/2, VH/2, VH * 0.9);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.4)');
  g.fillStyle = vig;
  g.fillRect(0, 0, VW, VH);
  g.restore();
}

// ═══════════════════════════════════════════════════════════════
// I18N
// ═══════════════════════════════════════════════════════════════
const FAKE_TR = {
  'hud.score': 'SCORE', 'hud.coinsTotal': 'TOTAL', 'hud.wave': 'WAVE {number}',
  'hud.bossWave': 'BOSS WAVE', 'hud.getReady': 'GET READY',
  'hud.chain': '{count}x CHAIN', 'hud.god': 'GOD MODE',
  'boss.warning': 'WARNING', 'boss.name': 'LEVIATHAN',
  'boss.taunt1': 'You dare approach?', 'boss.taunt2': 'Prepare to drown.',
  'boss.taunt3': 'No mercy.', 'boss.taunt4': 'Die.',
  'vehicle.weapon': 'CANNON', 'portal.enter': 'ENTER PORTAL',
  'dialogue.enemyName': 'ENEMY', 'dialogue.heroName': 'HERO',
  'hud.guided': 'HOMING x{count}', 'hud.grenade': 'GRENADE x{count}',
  'pickup.jetpack': 'JETPACK', 'pickup.jetpackHelp': 'PRESS ↑ TO FLY',
  'mission.label': 'MISSION {number}', 'mission.name': 'DESERT STORM',
  'mission.start': 'START',
  'weapon.pistol': 'PISTOL', 'weapon.mg': 'M.GUN', 'weapon.spread': 'SPREAD',
  'weapon.rocket': 'ROCKET', 'weapon.flame': 'FLAME',
  'weapon.grenades': 'GRENADE', 'weapon.homing': 'HOMING',
  'surv.taunt.0': 'Bring it on!', 'surv.hint.0': 'Collect coins for lives!',
};
function tr(key, vars){
  let s = FAKE_TR[key] || key;
  if(vars) for(const k in vars) s = s.replace('{'+k+'}', vars[k]);
  return s;
}

// ═══════════════════════════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════════════════════════
const WEAPONS = {
  pistol: {nameKey:'weapon.pistol', ammo:999, color:'#7ad0ff', firing:{interval:0.18}},
  mg: {nameKey:'weapon.mg', ammo:200, color:'#ffe76a', firing:{interval:0.07}},
  spread: {nameKey:'weapon.spread', ammo:80, color:'#68efff', firing:{interval:0.22}},
  rocket: {nameKey:'weapon.rocket', ammo:30, color:'#ff6845', firing:{interval:0.45}},
  flame: {nameKey:'weapon.flame', ammo:150, color:'#ff9a38', firing:{interval:0.05}},
  grenades: {nameKey:'weapon.grenades', ammo:20, color:'#9aff8a', firing:{interval:0.8}},
  homing: {nameKey:'weapon.homing', ammo:24, color:'#d070ff', firing:{interval:0.6}},
};

const weaponList = ['pistol','mg','spread','rocket','flame','grenades','homing'];
let weaponIdx = 0;
let scoreDisplay = 12450;
let hpBar = new AnimVal(3, 6);
let ammoBar = new AnimVal(999, 10);
let coinBar = new AnimVal(7, 8);
let ghostHp = 3;
let comboScale = { v: 1 };
let weaponSwitchT = 0;
let panelSlideIn = 0;
let screenShake = { x: 0, y: 0, intensity: 0 };
const floatingTexts = [];

function addFloatingText(x, y, text, color, opts={}){
  floatingTexts.push({
    x, y, text, color,
    vy: opts.vy || -60,
    life: opts.life || 1.2,
    maxLife: opts.life || 1.2,
    size: opts.size || 16,
    glow: opts.glow || false,
  });
}

function updateFloatingTexts(dt){
  for(let i = floatingTexts.length - 1; i >= 0; i--){
    const ft = floatingTexts[i];
    ft.y += ft.vy * dt;
    ft.vy *= 0.95;
    ft.life -= dt;
    if(ft.life <= 0) floatingTexts.splice(i, 1);
  }
}

function drawFloatingTexts(){
  for(const ft of floatingTexts){
    const alpha = clamp(ft.life / ft.maxLife, 0, 1);
    const scale = 1 + (1 - alpha) * 0.3;
    g.save();
    g.globalAlpha = alpha;
    g.translate(ft.x, ft.y);
    g.scale(scale, scale);
    drawText(ft.text, 0, 0, ft.size, ft.color, 'center', {
      family: '"Orbitron",sans-serif', bold: true,
      glow: ft.glow, glowColor: ft.color, glowSize: 8
    });
    g.restore();
  }
}

function addScreenShake(intensity){
  screenShake.intensity = Math.max(screenShake.intensity, intensity);
}

function updateScreenShake(dt){
  if(screenShake.intensity > 0){
    screenShake.x = (Math.random() - 0.5) * screenShake.intensity * 8;
    screenShake.y = (Math.random() - 0.5) * screenShake.intensity * 8;
    screenShake.intensity = Math.max(0, screenShake.intensity - dt * 4);
  } else {
    screenShake.x = 0;
    screenShake.y = 0;
  }
}

function makeG(){
  return {
    time: 0, score: 12450, lives: 3, maxLives: 5,
    coins: 7, COINS_PER_LIFE: 10, globalCoins: 342,
    mode: 'arcade', characterId: 'juan_p',
    hurtFlash: 0, godMode: false,
    bossCardT: 0, bannerT: 5, jetpackNoticeT: 0,
    camX: 0,
    combo: { t: 0, n: 0 },
    player: {
      x: 1200, y: 420, weapon: 'pistol', ammo: 999,
      inSlug: null, jetpackT: 0, homingMissiles: 0, grenades: 4,
      characterId: 'juan_p', hp: 100, maxHp: 100, armor: 60, maxArmor: 100,
    },
    pickups: [], boss: null, bossTriggered: false,
    survEdgeGlow: 0, survWaveClearT: 0,
    survStreak: 0, survStreakT: 0, survScorePulse: 0,
    wave: 0, waveBanner: 0, waveBreakT: 0, isBossWave: false,
    survChatMsg: null, survChatT: 0, survChatSide: 'enemy',
    companionActive: false,
    showTutorial: false, showHelp: false, showTankDismount: false,
    tutorial: { mini: { step: 0, finished: false, splashT: 0 }, coinMsgT: 0, completed: {} },
  };
}

let G = makeG();
window.G = G;

// ═══════════════════════════════════════════════════════════════
// MAIN HUD
// ═══════════════════════════════════════════════════════════════
function drawHUD(){
  const p = G.player;
  const t = G.time;
  const weapon = WEAPONS[p.weapon];
  const weaponColor = p.inSlug ? '#9aff8a' : weapon.color;

  // Animate values
  hpBar.set(p.hp); hpBar.update(1/60);
  coinBar.set(G.coins); coinBar.update(1/60);
  if(p.weapon !== 'pistol') ammoBar.set(p.ammo);
  else ammoBar.set(999);
  ammoBar.update(1/60);

  // Panel slide-in animation
  panelSlideIn = Math.min(1, panelSlideIn + 1/60 * 3);
  const slideOff = (1 - ease.out(panelSlideIn)) * 60;

  // ──────────── TOP LEFT: Health & Armor ────────────
  g.save();
  g.translate(-slideOff, 0);

  // Health panel
  drawPanel(12, 12, 200, 62, { accent: '#ff2d55', cornerCut: 8, cornerLen: 10 });

  // HP label
  drawText('HP', 22, 30, 11, 'rgba(255,100,120,0.8)', 'left', {family:'"Orbitron",sans-serif'});

  // Health bar
  drawHealthBar(48, 20, 148, 14, hpBar.v, p.maxHp, ghostHp, {
    segments: p.maxHp / 10, borderColor: 'rgba(255,45,85,0.3)'
  });

  // HP value
  drawText(Math.ceil(hpBar.v) + '/' + p.maxHp, 126, 30, 10, '#fff', 'center', {
    family:'"Orbitron",sans-serif', shadow: true
  });

  // Armor bar
  drawText('AR', 22, 54, 11, 'rgba(0,229,255,0.8)', 'left', {family:'"Orbitron",sans-serif'});
  drawHealthBar(48, 46, 148, 10, p.armor, p.maxArmor, p.armor, {
    segments: p.maxArmor / 10, borderColor: 'rgba(0,229,255,0.2)'
  });

  // Lives display
  drawText('×' + G.lives, 22, 68, 12, G.lives === 1 ? '#ff2d55' : '#ffffff', 'left', {
    family:'"Orbitron",sans-serif', glow: G.lives === 1, glowColor: '#ff2d55', glowSize: 8
  });

  // Heart icons for lives
  for(let i = 0; i < Math.min(G.lives, 5); i++){
    const pulse = G.lives === 1 && i === 0 ? 0.7 + Math.sin(t * 8) * 0.3 : 1;
    g.globalAlpha = pulse;
    drawIconHeart(52 + i * 16, 58, 12, true, { glow: G.lives <= 2 });
    g.globalAlpha = 1;
  }

  g.restore();

  // ──────────── TOP RIGHT: Weapon & Ammo ────────────
  g.save();
  g.translate(slideOff, 0);

  const wpnPanelW = 210;
  const wpnPanelH = p.inSlug ? 80 : 90;
  drawPanel(VW - wpnPanelW - 12, 12, wpnPanelW, wpnPanelH, {
    accent: weaponColor, cornerCut: 8, cornerLen: 10, glow: weaponSwitchT > 0
  });

  const wpnX = VW - wpnPanelW - 2;
  const wpnY = 20;

  // Weapon name
  const lowAmmo = !p.inSlug && p.weapon !== 'pistol' && p.ammo <= WEAPONS[p.weapon].ammo * 0.2;
  const nameColor = lowAmmo && Math.floor(t*7)%2===0 ? '#ff2d55' : weaponColor;
  drawText(tr(weapon.nameKey), wpnX + 10, wpnY + 12, 14, nameColor, 'left', {
    family: '"Orbitron",sans-serif', bold: true,
    glow: weaponSwitchT > 0, glowColor: weaponColor, glowSize: 10
  });

  // Weapon icon
  const iconBob = Math.sin(t * 2) * 1;
  drawIconWeapon(wpnX + 12, wpnY + 20 + iconBob, p.inSlug ? 'cannon' : p.weapon, weaponColor, {
    glow: true
  });

  // Ammo display
  if(p.inSlug){
    drawText('HP', wpnX + 50, wpnY + 38, 10, 'rgba(154,255,138,0.8)', 'left', {family:'"Orbitron",sans-serif'});
    drawHealthBar(wpnX + 72, wpnY + 30, 120, 10, p.inSlug.hp, p.inSlug.maxHp, p.inSlug.hp, {
      borderColor: 'rgba(154,255,138,0.3)'
    });
  } else {
    // Ammo count with arc
    const ammoVal = p.weapon === 'pistol' ? '∞' : Math.max(0, Math.round(ammoBar.v));
    const ammoMax = WEAPONS[p.weapon].ammo;
    const ammoColor = lowAmmo ? '#ff2d55' : '#ffffff';

    // Ammo arc
    drawAmmoArc(wpnX + 168, wpnY + 52, 26, p.weapon === 'pistol' ? 1 : ammoBar.v, p.weapon === 'pistol' ? 1 : ammoMax, weaponColor);

    // Ammo number in center of arc
    drawText(String(ammoVal), wpnX + 168, wpnY + 56, 13, ammoColor, 'center', {
      family: '"Orbitron",sans-serif', bold: true,
      glow: lowAmmo, glowColor: '#ff2d55', glowSize: 6
    });

    // Ammo label
    drawText('AMMO', wpnX + 168, wpnY + 72, 8, 'rgba(255,255,255,0.4)', 'center', {
      family: '"Orbitron",sans-serif'
    });
  }

  // Secondary weapon
  const secY = wpnY + (p.inSlug ? 50 : 72);
  const secColor = p.jetpackT > 0 ? '#ffb347' : p.homingMissiles > 0 ? '#d070ff' : '#9aff8a';
  if(p.jetpackT > 0){
    drawIconJetpack(wpnX + 10, wpnY + 56, '#ffb347');
  } else if(p.homingMissiles > 0){
    drawIconGrenade(wpnX + 10, wpnY + 56, '#d070ff', {glow:true});
  } else {
    drawIconGrenade(wpnX + 10, wpnY + 56, '#9aff8a');
  }
  const secCount = p.inSlug ? p.inSlug.hp : p.jetpackT > 0 ? Math.ceil(p.jetpackT) : (p.homingMissiles > 0 ? p.homingMissiles : p.grenades);
  const secLabel = p.jetpackT > 0 ? 'JET' : p.homingMissiles > 0 ? 'HOM' : 'GRD';
  drawText(secLabel, wpnX + 32, secY + 8, 9, secColor, 'left', {family:'"Orbitron",sans-serif'});
  drawText('×' + Math.max(0, secCount), wpnX + 62, secY + 8, 11, '#ffffff', 'left', {
    family:'"Orbitron",sans-serif', bold: true
  });

  g.restore();

  // ──────────── TOP CENTER: Score & Coins ────────────
  // Score display
  scoreDisplay = lerp(scoreDisplay, G.score, 0.08);
  const scoreStr = String(Math.round(scoreDisplay)).padStart(8, '0');
  const scorePulse = G.survScorePulse > 0 ? G.survScorePulse : 0;

  g.save();
  g.translate(0, -slideOff * 0.5);
  drawPanel(VW/2 - 110, 8, 220, 36, { accent: '#ffd700', cornerCut: 6, cornerLen: 8, glow: scorePulse > 0.3 });

  drawIconScore(VW/2 - 96, 16, 18);
  drawText(scoreStr, VW/2 + 6, 32, 20, scorePulse > 0.3 ? '#ffffff' : '#ffe28a', 'center', {
    family: '"Orbitron",sans-serif', bold: true,
    glow: scorePulse > 0.3, glowColor: '#ffd700', glowSize: 8 + scorePulse * 10
  });

  // Coins
  drawIconCoin(VW/2 + 62, 16, 14, {glow: true});
  drawText(String(G.globalCoins), VW/2 + 82, 30, 14, '#ffd700', 'left', {
    family: '"Orbitron",sans-serif', bold: true
  });

  // Coin progress to extra life
  const cp = clamp(coinBar.v / G.COINS_PER_LIFE, 0, 1);
  drawHealthBar(VW/2 - 40, 48, 80, 4, G.coins, G.COINS_PER_LIFE, G.coins, {
    borderColor: 'rgba(255,215,0,0.2)'
  });
  drawText(G.coins + '/' + G.COINS_PER_LIFE, VW/2 + 48, 52, 8, '#ffd700', 'left', {
    family: '"Orbitron",sans-serif'
  });

  g.restore();

  // ──────────── COMBO / CHAIN ────────────
  if(G.combo.t > 0 && G.combo.n >= 2){
    const comboAlpha = clamp(G.combo.t / 0.5, 0, 1);
    const comboY = 90;
    g.save();
    g.globalAlpha = comboAlpha;

    // Combo background
    drawPanel(VW - 170, comboY, 158, 30, { accent: '#ff6b35', cornerCut: 6, cornerLen: 8, glow: true });

    // Combo text with scale
    const cscale = comboScale.v;
    g.save();
    g.translate(VW - 91, comboY + 18);
    g.scale(cscale, cscale);
    drawText(G.combo.n + 'x CHAIN', 0, 0, 14, '#ffaa44', 'center', {
      family: '"Orbitron",sans-serif', bold: true,
      glow: true, glowColor: '#ff6b35', glowSize: 8
    });
    g.restore();

    // Timer bar
    drawSegmentedBarModern(VW - 165, comboY + 24, 148, 4, G.combo.t, 2.2, '#ff6b35', { segments: 12 });

    g.restore();
  }

  // ──────────── PICKUP NOTIFICATION ────────────
  if(G.pickups.length > 0){
    const pickup = G.pickups[0];
    const pColor = WEAPONS[pickup.type] ? WEAPONS[pickup.type].color : '#9aff8a';
    const pickupY = G.combo.t > 0 && G.combo.n >= 2 ? 128 : 90;

    g.save();
    const pickupSlide = ease.out(Math.min(1, (G.time % 100) * 5));
    g.translate((1 - pickupSlide) * 200, 0);

    drawPanel(VW - 200, pickupY, 188, 34, { accent: pColor, cornerCut: 6, cornerLen: 8 });

    if(WEAPONS[pickup.type]) drawIconWeapon(VW - 190, pickupY + 8, pickup.type, pColor, {glow:true});
    else drawIconGrenade(VW - 188, pickupY + 6, pColor, {glow:true});

    const label = WEAPONS[pickup.type] ? tr(WEAPONS[pickup.type].nameKey) :
      pickup.type === 'homing' ? tr('hud.guided',{count:10}) :
      pickup.type === 'jetpack' ? tr('pickup.jetpack') : tr('hud.grenade',{count:6});
    drawText('▸ ' + label, VW - 160, pickupY + 22, 11, pColor, 'left', {
      family: '"Orbitron",sans-serif'
    });

    g.restore();
  }

  // ──────────── COMPANION ────────────
  if(G.companionActive){
    const compY = VH - 48;
    g.save();
    g.translate(0, slideOff);

    drawPanel(12, compY, 180, 36, { accent: '#b44dff', cornerCut: 6, cornerLen: 8 });

    drawIconCompanion(16, compY + 6);

    drawText('MARQUIS', 44, compY + 16, 10, '#e6d2ff', 'left', {
      family: '"Orbitron",sans-serif'
    });

    const remain = Math.ceil(30 + Math.sin(t) * 10);
    drawText(remain + 's', 170, compY + 16, 10, '#ffffff', 'right', {
      family: '"Orbitron",sans-serif'
    });

    // Timer bar
    const prog = remain / 60;
    drawHealthBar(44, compY + 24, 140, 5, remain, 60, remain, {
      borderColor: 'rgba(180,77,255,0.3)'
    });

    g.restore();
  }

  // ──────────── BOSS BAR ────────────
  if(G.boss && G.boss.state !== 'enter'){
    const bw = 500, bx = (VW - bw) / 2;
    const bossPanelY = VH - 46;

    g.save();
    drawPanel(bx - 10, bossPanelY, bw + 20, 38, {
      accent: '#ff2d55', cornerCut: 8, cornerLen: 12, glow: true
    });

    // Boss name
    drawText(tr(G.boss.nameKey || 'boss.name'), bx + 4, bossPanelY + 16, 12, '#ff9a7f', 'left', {
      family: '"Orbitron",sans-serif', bold: true,
      glow: true, glowColor: '#ff2d55', glowSize: 6
    });

    // HP percentage
    const bossRatio = G.boss.hp / G.boss.maxHp;
    drawText(Math.round(bossRatio * 100) + '%', bx + bw - 4, bossPanelY + 16, 11, '#ffffff', 'right', {
      family: '"Orbitron",sans-serif'
    });

    // Boss health bar
    const bossColor = bossRatio < 0.35 ? '#ff2d55' : bossRatio < 0.6 ? '#ff6b35' : '#f05a3f';
    drawSegmentedBarModern(bx + 4, bossPanelY + 22, bw - 8, 10, G.boss.hp, G.boss.maxHp, bossColor, {
      segments: 25, gap: 1
    });

    // Phase markers
    if(bossRatio > 0.33 && bossRatio < 0.35){
      drawText('PHASE 2', bx + bw/2, bossPanelY + 16, 9, '#ffaa00', 'center', {
        family: '"Orbitron",sans-serif', glow: true, glowColor: '#ffaa00'
      });
    }

    g.restore();
  }

  // ──────────── BOSS INTRO CARD ────────────
  if(G.bossCardT > 0 && G.boss){
    const intro = 3.2 - G.bossCardT;
    const fadeIn = clamp(intro * 3, 0, 1);
    const fadeOut = clamp(G.bossCardT * 2, 0, 1);
    const alpha = fadeIn * fadeOut;

    g.save();
    g.globalAlpha = alpha;

    // Letterbox bars
    g.fillStyle = 'rgba(0,0,0,0.9)';
    g.fillRect(0, 0, VW, 20);
    g.fillRect(0, VH - 20, VW, 20);

    // Warning flash
    if(intro < 0.5){
      g.fillStyle = colorWithAlpha('#ff2d55', 0.15 * (1 - intro * 2));
      g.fillRect(0, 0, VW, VH);
    }

    // Warning text
    const warningScale = ease.outElastic(clamp(intro * 2, 0, 1));
    g.save();
    g.translate(VW/2, 80);
    g.scale(warningScale, warningScale);
    drawText('⚠ ' + tr('boss.warning') + ' ⚠', 0, 0, 14, '#ff8a72', 'center', {
      family: '"Orbitron",sans-serif', glow: true, glowColor: '#ff2d55', glowSize: 12
    });
    g.restore();

    // Boss name
    const nameScale = ease.outBack(clamp((intro - 0.3) * 2, 0, 1));
    g.save();
    g.translate(VW/2, 110);
    g.scale(nameScale, nameScale);
    drawText(tr(G.boss.nameKey || 'boss.name'), 0, 0, 32, '#ffffff', 'center', {
      family: '"Orbitron",sans-serif', bold: true,
      glow: true, glowColor: '#ff6b35', glowSize: 15
    });
    g.restore();

    // Taunt
    const qi = Math.min(4, Math.floor(intro / 0.7) + 1);
    const tauntAlpha = clamp((intro - 0.8) * 3, 0, 1);
    g.globalAlpha = alpha * tauntAlpha;
    drawText(tr('boss.taunt' + qi), VW/2, 148, 12, '#ffe4bd', 'center', {
      family: '"Orbitron",sans-serif'
    });

    g.restore();
  }

  // ──────────── SURVIVAL MODE ────────────
  if(G.mode === 'survival'){
    // Edge glow
    if(G.survEdgeGlow > 0){
      g.save(); g.globalAlpha = G.survEdgeGlow;
      const edgeW = 30;
      const grad1 = g.createLinearGradient(0,0,edgeW,0);
      grad1.addColorStop(0, '#ff4400'); grad1.addColorStop(1, 'transparent');
      g.fillStyle = grad1; g.fillRect(0,0,edgeW,VH);
      const grad2 = g.createLinearGradient(VW,0,VW-edgeW,0);
      grad2.addColorStop(0, '#ff4400'); grad2.addColorStop(1, 'transparent');
      g.fillStyle = grad2; g.fillRect(VW-edgeW,0,edgeW,VH);
      g.restore();
    }

    // Wave clear ripple
    if(G.survWaveClearT > 0){
      const rt = 1 - G.survWaveClearT;
      g.save();
      g.globalAlpha = (1 - rt) * 0.5;
      g.strokeStyle = '#ffd700';
      g.lineWidth = 3 * (1 - rt);
      g.shadowColor = '#ffd700'; g.shadowBlur = 10;
      g.beginPath(); g.arc(VW/2, VH/2, rt * 400, 0, Math.PI*2); g.stroke();
      g.restore();
    }

    // Kill streak
    if(G.survStreak >= 3){
      const sa = clamp(G.survStreakT / 1.5, 0, 1);
      g.save(); g.globalAlpha = sa;
      const streakColor = G.survStreak >= 20 ? '#00ffff' :
        G.survStreak >= 16 ? '#ff00ff' : G.survStreak >= 12 ? '#ff2d55' :
        G.survStreak >= 8 ? '#ff6b35' : '#ffd700';
      const streakLabel = G.survStreak >= 20 ? 'LEGENDARY' :
        G.survStreak >= 16 ? 'GODLIKE' : G.survStreak >= 12 ? 'RAMPAGE' :
        G.survStreak >= 8 ? 'UNSTOPPABLE' : 'KILL STREAK';

      const sScale = ease.outBack(clamp(G.survStreakT * 2, 0, 1));
      g.save();
      g.translate(VW/2, 100);
      g.scale(sScale, sScale);
      drawText(streakLabel + ' ×' + G.survStreak, 0, 0, 18, streakColor, 'center', {
        family: '"Orbitron",sans-serif', bold: true,
        glow: true, glowColor: streakColor, glowSize: 12
      });
      g.restore();
      g.restore();
    }

    // Wave banner
    if(G.waveBanner > 0){
      const a = G.waveBanner > 0.4 ? 1 : G.waveBanner / 0.4;
      const sc = G.waveBanner > 1.8 ? 1 + (G.waveBanner - 1.8) * 3 : 1;
      g.save(); g.globalAlpha = a;
      g.save();
      g.translate(VW/2, VH/2 - 60);
      g.scale(Math.min(sc, 1.2), Math.min(sc, 1.2));
      drawText(tr('hud.wave',{number:G.wave}), 0, 0, 42,
        G.isBossWave ? '#ff2d55' : '#ffa500', 'center', {
          family: '"Orbitron",sans-serif', bold: true,
          glow: true, glowColor: G.isBossWave ? '#ff2d55' : '#ffa500', glowSize: 15
        });
      if(G.isBossWave){
        drawText(tr('hud.bossWave'), 0, 35, 20, '#ff2d55', 'center', {
          family: '"Orbitron",sans-serif', glow: true, glowColor: '#ff2d55', glowSize: 10
        });
      }
      g.restore();
      g.restore();
    } else if(G.waveBreakT > 0 && G.wave > 0){
      const pulse = 0.7 + Math.sin(t * 4) * 0.3;
      g.globalAlpha = pulse;
      drawText(tr('hud.getReady'), VW/2, VH/2 - 50, 22, '#ffffff', 'center', {
        family: '"Orbitron",sans-serif', glow: true, glowColor: '#00e5ff', glowSize: 10
      });
      g.globalAlpha = 1;
    }
  }

  // ──────────── CHAT / DIALOGUE ────────────
  if(G.survChatMsg){
    g.save();
    const isE = G.survChatSide === 'enemy';
    const ac = isE ? '#ff2d55' : '#00e5ff';
    const age = 10 - G.survChatT;
    const fi = clamp(age * 3, 0, 1);
    const fo = G.survChatT < 1.5 ? G.survChatT / 1.5 : 1;
    g.globalAlpha = clamp(fi * fo, 0, 1);

    const bx = 10, by = VH - 64, bw = 300, bh = 50;
    drawPanel(bx, by, bw, bh, { accent: ac, cornerCut: 6, cornerLen: 8 });

    // Accent bar
    g.fillStyle = ac;
    g.fillRect(bx + 2, by + 4, 3, bh - 8);

    // Portrait area
    g.fillStyle = isE ? 'rgba(80,20,30,0.9)' : 'rgba(20,40,80,0.9)';
    g.fillRect(bx + 10, by + 6, 38, 38);

    // Portrait scanlines
    g.globalAlpha = 0.15;
    g.fillStyle = '#000';
    for(let sy = by + 8; sy < by + 42; sy += 3) g.fillRect(bx + 10, sy, 38, 1);
    g.globalAlpha = clamp(fi * fo, 0, 1);

    // Eye dots in portrait
    g.fillStyle = isE ? '#ff4444' : '#44ff44';
    g.shadowColor = isE ? '#ff4444' : '#44ff44'; g.shadowBlur = 3;
    g.fillRect(bx + 20, by + 20, 3, 3); g.fillRect(bx + 30, by + 20, 3, 3);
    g.shadowBlur = 0;

    // Name
    const nk = isE ? 'dialogue.enemyName' : 'dialogue.heroName';
    drawText(tr(nk), bx + 56, by + 18, 10, '#ffe28a', 'left', {family:'"Orbitron",sans-serif'});

    // Message
    drawText(G.survChatMsg, bx + 56, by + 36, 10, '#ffffff', 'left', {
      family: '"Rajdhani",sans-serif'
    });

    g.restore();
  }

  // ──────────── GOD MODE ────────────
  if(G.godMode){
    const godPulse = 0.6 + Math.sin(t * 4) * 0.4;
    g.save(); g.globalAlpha = godPulse;
    drawPanel(VW - 100, VH - 32, 88, 22, { accent: '#39ff14', cornerCut: 4, cornerLen: 6, glow: true });
    drawText('⚡ GOD MODE', VW - 56, VH - 16, 9, '#39ff14', 'center', {
      family: '"Orbitron",sans-serif', glow: true, glowColor: '#39ff14', glowSize: 8
    });
    g.restore();
  }

  // ──────────── HURT FLASH ────────────
  if(G.hurtFlash > 0){
    g.save();
    g.globalAlpha = clamp(G.hurtFlash * 0.6, 0, 0.4);
    const vg = g.createRadialGradient(VW/2, VH/2, VH*0.2, VW/2, VH/2, VH*0.75);
    vg.addColorStop(0, 'rgba(180,20,10,0)');
    vg.addColorStop(0.7, 'rgba(180,20,10,0.5)');
    vg.addColorStop(1, 'rgba(180,20,10,1)');
    g.fillStyle = vg;
    g.fillRect(0, 0, VW, VH);

    // Red edge pulse
    g.fillStyle = colorWithAlpha('#ff0000', G.hurtFlash * 0.3);
    g.fillRect(0, 0, VW, 3);
    g.fillRect(0, VH-3, VW, 3);
    g.fillRect(0, 0, 3, VH);
    g.fillRect(VW-3, 0, 3, VH);

    g.restore();
  }

  // ──────────── CROSSHAIR (survival mode) ────────────
  if(G.mode === 'survival' && !G.showTutorial && !G.showHelp){
    g.save();
    const chX = VW/2, chY = VH/2;
    const chPulse = 0.4 + Math.sin(t * 3) * 0.1;
    g.globalAlpha = chPulse;
    g.strokeStyle = '#00e5ff';
    g.lineWidth = 1.5;

    // Outer ring
    g.beginPath(); g.arc(chX, chY, 18, 0, Math.PI*2); g.stroke();

    // Cross lines
    const gap = 6, len = 12;
    g.beginPath();
    g.moveTo(chX - gap - len, chY); g.lineTo(chX - gap, chY);
    g.moveTo(chX + gap, chY); g.lineTo(chX + gap + len, chY);
    g.moveTo(chX, chY - gap - len); g.lineTo(chX, chY - gap);
    g.moveTo(chX, chY + gap); g.lineTo(chX, chY + gap + len);
    g.stroke();

    // Center dot
    g.fillStyle = '#00e5ff';
    g.shadowColor = '#00e5ff'; g.shadowBlur = 4;
    g.beginPath(); g.arc(chX, chY, 2, 0, Math.PI*2); g.fill();

    // Corner ticks on outer ring
    g.shadowBlur = 0;
    g.globalAlpha = chPulse * 0.6;
    for(let i = 0; i < 4; i++){
      const a = (i/4) * Math.PI*2 + t * 0.5;
      const r = 22;
      g.beginPath();
      g.moveTo(chX + Math.cos(a) * r, chY + Math.sin(a) * r);
      g.lineTo(chX + Math.cos(a) * (r + 5), chY + Math.sin(a) * (r + 5));
      g.stroke();
    }

    g.restore();
  }

  // ──────────── OBJECTIVE TRACKER (top-left bottom) ────────────
  if(G.mode === 'survival' && G.wave > 0 && !G.showTutorial && !G.showHelp){
    g.save();
    const objY = 82;
    drawPanel(12, objY, 160, 28, { accent: '#ffa500', cornerCut: 5, cornerLen: 6, borderAlpha: 0.2 });
    drawText('WAVE ' + G.wave, 24, objY + 12, 10, '#ffa500', 'left', {
      family: '"Orbitron",sans-serif', glow: true, glowColor: '#ffa500', glowSize: 4
    });
    drawText('SCORE: ' + String(G.score).padStart(7,'0'), 24, objY + 24, 8, 'rgba(255,255,255,0.6)', 'left', {
      family: '"Orbitron",sans-serif'
    });
    g.restore();
  }

  // ──────────── COMPASS (top center bottom) ────────────
  if(!G.showTutorial && !G.showHelp){
    g.save();
    const compX = VW/2, compY = VH - 12;
    g.globalAlpha = 0.4;
    g.strokeStyle = 'rgba(255,255,255,0.3)';
    g.lineWidth = 1;

    // Compass line
    g.beginPath();
    g.moveTo(compX - 60, compY);
    g.lineTo(compX + 60, compY);
    g.stroke();

    // Direction markers
    const angle = (G.time * 0.2) % (Math.PI * 2);
    const dirs = ['N','','E','','S','','W',''];
    for(let i = 0; i < dirs.length; i++){
      const a = (i / dirs.length) * Math.PI * 2 - angle;
      const x = compX + Math.sin(a) * 50;
      const alpha = Math.max(0, 1 - Math.abs(Math.sin(a)) * 1.5) * 0.5;
      g.globalAlpha = alpha;
      if(dirs[i]){
        g.fillStyle = dirs[i] === 'N' ? '#ff4444' : '#aaaaaa';
        drawText(dirs[i], x, compY - 2, 7, dirs[i] === 'N' ? '#ff4444' : '#aaaaaa', 'center', {family:'"Orbitron",sans-serif', shadow: false});
      } else {
        g.fillStyle = '#ffffff';
        g.fillRect(x - 0.5, compY - 3, 1, 6);
      }
    }
    g.restore();
  }

  // ──────────── WEAPON ROSTER (weapon switch overlay) ────────────
  if(weaponSwitchT > 0){
    g.save();
    const rosterAlpha = clamp(weaponSwitchT, 0, 1);
    g.globalAlpha = rosterAlpha;

    const rosterW = weaponList.length * 44 + 20;
    const rosterX = VW/2 - rosterW/2;
    const rosterY = VH - 80;

    drawPanel(rosterX, rosterY, rosterW, 50, {
      accent: WEAPONS[G.player.weapon].color,
      cornerCut: 6, cornerLen: 8, glow: true
    });

    for(let i = 0; i < weaponList.length; i++){
      const wx = rosterX + 14 + i * 44;
      const wy = rosterY + 10;
      const isActive = weaponList[i] === G.player.weapon;
      const wc = WEAPONS[weaponList[i]].color;

      // Active highlight
      if(isActive){
        g.fillStyle = colorWithAlpha(wc, 0.2);
        g.fillRect(wx - 4, wy - 4, 38, 38);
        g.strokeStyle = wc;
        g.lineWidth = 1.5;
        g.strokeRect(wx - 4, wy - 4, 38, 38);
      }

      // Weapon icon (smaller)
      g.save();
      g.translate(wx, wy);
      g.scale(0.7, 0.7);
      drawIconWeapon(0, 4, weaponList[i], isActive ? wc : colorWithAlpha(wc, 0.4));
      g.restore();

      // Active indicator dot
      if(isActive){
        g.fillStyle = wc;
        g.shadowColor = wc; g.shadowBlur = 4;
        g.beginPath(); g.arc(wx + 13, wy + 34, 3, 0, Math.PI*2); g.fill();
        g.shadowBlur = 0;
      }
    }

    g.restore();
  }
}

// ═══════════════════════════════════════════════════════════════
// TUTORIAL OVERLAY
// ═══════════════════════════════════════════════════════════════
function drawMiniTutorial(){
  if(!G.showTutorial) return;
  const t = G.tutorial;
  if(!t) return;
  const m = t.mini;
  const cx = VW/2, cy = VH/2;

  const stepLabels = [
    { label: '→ MOVE RIGHT', key1: '→', key2: 'D' },
    { label: '← MOVE LEFT', key1: '←', key2: 'A' },
    { label: '⬆ JUMP', key1: 'SPACE', key2: '' },
    { label: 'DOUBLE JUMP', key1: 'SPACE', key2: '', sub: 'AGAIN MID-AIR' },
    { label: 'FIRE', key1: 'J', key2: 'Z' },
    { label: 'DIAGONAL FIRE', key1: '↑', key2: 'J', combo: true, sub: 'HOLD UP + DIRECTION' },
    { label: 'GRENADE', key1: 'L', key2: 'X' },
    { label: 'SLIDE / DASH', key1: 'H', key2: '', sub: 'INVINCIBLE DURING SLIDE' },
    { label: 'CYCLE WEAPON', key1: 'I', key2: '', sub: 'SWITCHES COLLECTED WEAPONS' },
  ];

  // Coin message
  if(t.coinMsgT > 0 && m.finished){
    g.save();
    drawPanel(cx - 190, cy - 55, 380, 110, { accent: '#ffd700', cornerCut: 8, glow: true });
    drawIconCoin(cx - 150, cy - 30, 28, {glow:true});
    drawText('COINS = EXTRA LIFE', cx + 10, cy - 16, 20, '#ffd700', 'center', {
      family: '"Orbitron",sans-serif', bold: true, glow: true, glowColor: '#ffd700', glowSize: 10
    });
    drawText('Collect 10 coins per life', cx, cy + 24, 14, '#ffffff', 'center', {
      family: '"Rajdhani",sans-serif'
    });
    g.restore();
    return;
  }

  g.save();

  // Backdrop
  g.fillStyle = 'rgba(0,0,0,0.4)';
  g.fillRect(0, 0, VW, VH);

  // Splash burst
  if(m.splashT > 0){
    const p = 1 - m.splashT / 0.55;
    const alpha = Math.max(0, 1 - p);
    const r = 20 + p * 100;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = alpha * 0.7;
    g.strokeStyle = '#ffd74a'; g.lineWidth = 3;
    g.shadowColor = '#ffd74a'; g.shadowBlur = 10;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI*2); g.stroke();
    g.globalAlpha = alpha * 0.4;
    g.strokeStyle = '#00e5ff'; g.lineWidth = 2;
    g.shadowColor = '#00e5ff';
    g.beginPath(); g.arc(cx, cy, r*0.66, 0, Math.PI*2); g.stroke();

    // Radial lines
    g.globalAlpha = alpha * 0.6;
    g.strokeStyle = '#ffe45f'; g.lineWidth = 2;
    g.beginPath();
    for(let i = 0; i < 8; i++){
      const a = (i/8)*Math.PI*2 + p*0.8;
      g.moveTo(cx+Math.cos(a)*r*0.4, cy+Math.sin(a)*r*0.4);
      g.lineTo(cx+Math.cos(a)*r*(0.7+p*0.3), cy+Math.sin(a)*r*(0.7+p*0.3));
    }
    g.stroke();
    g.restore();
  }

  if(m.step < stepLabels.length){
    const s = stepLabels[m.step];

    // Step panel
    drawPanel(cx - 180, cy - 80, 360, 180, { accent: '#00e5ff', cornerCut: 10, cornerLen: 14, glow: true });

    // Step counter
    drawText('STEP ' + (m.step+1) + '/' + stepLabels.length, cx, cy - 62, 10, 'rgba(0,229,255,0.6)', 'center', {
      family: '"Orbitron",sans-serif'
    });

    // Step label
    drawText(s.label, cx, cy - 38, 22, '#ffd700', 'center', {
      family: '"Orbitron",sans-serif', bold: true,
      glow: true, glowColor: '#ffd700', glowSize: 8
    });

    if(s.sub){
      drawText(s.sub, cx, cy - 16, 12, '#8ae0ff', 'center', {family: '"Rajdhani",sans-serif'});
    }

    // Key buttons
    const btnY = cy + 10;
    function drawKey(key, xOff, isSpace){
      const w = isSpace ? 72 : (key.length > 1 ? 44 : 32);
      const h = 32;
      const kx = cx + xOff - w/2;

      // Key background with bevel
      const keyGrad = g.createLinearGradient(kx, btnY, kx, btnY + h);
      keyGrad.addColorStop(0, '#3a4560');
      keyGrad.addColorStop(0.5, '#2a3548');
      keyGrad.addColorStop(1, '#1a2538');
      g.fillStyle = keyGrad;
      g.fillRect(kx, btnY, w, h);

      // Key border
      g.strokeStyle = '#00e5ff';
      g.lineWidth = 1.5;
      g.strokeRect(kx, btnY, w, h);

      // Key shine
      g.fillStyle = 'rgba(255,255,255,0.08)';
      g.fillRect(kx + 2, btnY + 2, w - 4, h/2 - 2);

      // Key press animation
      const flash = Math.sin(G.time * 6) > 0.3;
      if(flash){
        g.fillStyle = colorWithAlpha('#00e5ff', 0.15);
        g.fillRect(kx, btnY, w, h);
      }

      // Key text
      drawText(key, cx + xOff, btnY + 20, 12, '#ffffff', 'center', {
        family: '"Orbitron",sans-serif', bold: true,
        glow: flash, glowColor: '#00e5ff', glowSize: 4
      });
    }

    if(s.combo){
      drawKey(s.key1, -50, s.key1 === 'SPACE');
      drawText('+', cx, btnY + 18, 16, '#ffd700', 'center', {family:'"Orbitron",sans-serif'});
      drawKey(s.key2, 50, false);
    } else if(s.key2){
      drawKey(s.key1, -40, s.key1 === 'SPACE');
      drawText('OR', cx, btnY + 18, 11, 'rgba(255,255,255,0.5)', 'center', {family:'"Orbitron",sans-serif'});
      drawKey(s.key2, 40, false);
    } else {
      drawKey(s.key1, 0, s.key1 === 'SPACE');
    }

    // Progress dots
    const dotY = cy + 62;
    for(let i = 0; i < stepLabels.length; i++){
      const dotColor = i < m.step ? '#39ff14' : i === m.step ? '#ffd700' : 'rgba(255,255,255,0.15)';
      const dotSize = i === m.step ? 5 : 3;
      g.fillStyle = dotColor;
      if(i === m.step){
        g.shadowColor = '#ffd700'; g.shadowBlur = 6;
      }
      g.beginPath();
      g.arc(cx - (stepLabels.length-1)*10 + i*20, dotY, dotSize, 0, Math.PI*2);
      g.fill();
      g.shadowBlur = 0;
    }

  } else {
    // Completion
    drawPanel(cx - 160, cy - 40, 320, 80, { accent: '#39ff14', cornerCut: 8, glow: true });
    drawText('★  NOW EXPLORE!  ★', cx, cy - 8, 22, '#ffd700', 'center', {
      family: '"Orbitron",sans-serif', bold: true,
      glow: true, glowColor: '#ffd700', glowSize: 10
    });
    drawText('→  MOVE FORWARD  →', cx, cy + 22, 14, '#ffffff', 'center', {
      family: '"Rajdhani",sans-serif'
    });
  }
  g.restore();
}

// ═══════════════════════════════════════════════════════════════
// TANK DISMOUNT PROMPT
// ═══════════════════════════════════════════════════════════════
function drawTankDismountPrompt(){
  if(!G.showTankDismount) return;
  const cx = VW/2, y = VH - 50;
  g.save();
  drawPanel(cx - 150, y, 300, 38, { accent: '#00e5ff', cornerCut: 6, cornerLen: 8 });

  drawText('GET OUT:', cx - 90, y + 24, 12, '#8ae0ff', 'left', {family:'"Orbitron",sans-serif'});

  // Key chips
  function chip(key, x, w){
    const keyGrad = g.createLinearGradient(x, y + 8, x, y + 30);
    keyGrad.addColorStop(0, '#ffe45f'); keyGrad.addColorStop(1, '#cc9900');
    g.fillStyle = keyGrad;
    g.fillRect(x, y + 8, w, 22);
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1;
    g.strokeRect(x, y + 8, w, 22);
    drawText(key, x + w/2, y + 22, 10, '#1a1408', 'center', {
      family: '"Orbitron",sans-serif', bold: true, shadow: false
    });
  }
  chip('↓', cx - 20, 24);
  drawText('+', cx + 12, y + 24, 12, '#ffffff', 'center', {family:'"Orbitron",sans-serif'});
  chip('JUMP', cx + 30, 48);

  g.restore();
}

// ═══════════════════════════════════════════════════════════════
// HELP SCREEN
// ═══════════════════════════════════════════════════════════════
function drawHelpScreen(){
  if(!G.showHelp) return;

  // Backdrop
  g.fillStyle = 'rgba(3,7,14,0.88)';
  g.fillRect(0, 0, VW, VH);

  drawPanel(80, 30, VW - 160, VH - 60, { accent: '#ffd700', cornerCut: 12, cornerLen: 16, glow: true });

  drawText('FIELD MANUAL', VW/2, 68, 28, '#ffe28a', 'center', {
    family: '"Orbitron",sans-serif', bold: true,
    glow: true, glowColor: '#ffd700', glowSize: 10
  });

  // Divider line
  g.strokeStyle = 'rgba(255,215,0,0.2)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(120, 80); g.lineTo(VW-120, 80); g.stroke();

  const rows = [
    { num: '01', title: 'MOVEMENT', color: '#dce8ee', icon: 'move' },
    { num: '02', title: 'COMBAT', color: '#ff6b35', icon: 'combat' },
    { num: '03', title: 'VEHICLE', color: '#9aff8a', icon: 'vehicle' },
    { num: '04', title: 'SYSTEM', color: '#aeb8c2', icon: 'system' },
    { num: '05', title: 'SPIDER-TANK', color: '#ffb347', icon: 'tank' },
  ];

  for(let i = 0; i < rows.length; i++){
    const ry = 100 + i * 68;
    const r = rows[i];

    // Row background
    g.fillStyle = 'rgba(255,255,255,0.03)';
    g.fillRect(110, ry, VW - 220, 56);

    // Left accent bar
    g.fillStyle = r.color;
    g.fillRect(110, ry, 3, 56);

    // Number
    drawText(r.num, 130, ry + 34, 14, '#ffb347', 'left', {family:'"Orbitron",sans-serif'});

    // Title
    drawText(r.title, 270, ry + 34, 13, r.color, 'left', {family:'"Orbitron",sans-serif', bold: true});

    // Key hints
    if(i === 0){
      drawHelpKey('W', 430, ry + 12); drawHelpKey('A', 400, ry + 28);
      drawHelpKey('S', 430, ry + 28); drawHelpKey('D', 460, ry + 28);
    } else if(i === 1){
      drawHelpKey('J', 400, ry + 18, 30);
      drawIconWeapon(440, ry + 22, 'mg', '#ffe76a');
      g.fillStyle = '#ff6b35'; g.fillRect(470, ry + 26, 20, 2);
    } else if(i === 2){
      drawIconWeapon(400, ry + 18, 'cannon', '#9aff8a');
    } else if(i === 3){
      drawHelpKey('ESC', 400, ry + 18, 44); drawHelpKey('M', 452, ry + 18, 28);
    } else {
      drawHelpKey('J', 400, ry + 18, 28); drawHelpKey('L', 440, ry + 18, 28);
    }
  }

  // Footer
  drawText('Tip: Rebind controls in Settings (ESC)', VW/2, VH - 62, 12, '#ffe28a', 'center', {
    family: '"Rajdhani",sans-serif'
  });
  const closePulse = 0.5 + Math.sin(G.time * 4) * 0.5;
  g.globalAlpha = closePulse;
  drawText('Press ESC or click to close', VW/2, VH - 40, 13, '#ffffff', 'center', {
    family: '"Rajdhani",sans-serif'
  });
  g.globalAlpha = 1;
}

function drawHelpKey(label, x, y, w){
  const width = w || 28;
  const keyGrad = g.createLinearGradient(x, y, x, y + 22);
  keyGrad.addColorStop(0, '#2a3548'); keyGrad.addColorStop(1, '#1a2538');
  g.fillStyle = keyGrad;
  g.fillRect(x, y, width, 22);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  g.fillRect(x + 1, y + 1, width - 2, 10);
  g.strokeStyle = 'rgba(100,140,180,0.4)'; g.lineWidth = 1;
  g.strokeRect(x, y, width, 22);
  drawText(label, x + width/2, y + 15, 9, '#ffffff', 'center', {
    family: '"Orbitron",sans-serif', shadow: false
  });
}

// ═══════════════════════════════════════════════════════════════
// MAIN LOOP
// ═══════════════════════════════════════════════════════════════
let lastTime = performance.now();

function loop(now){
  const dt = Math.min(1/30, (now - lastTime) / 1000);
  lastTime = now;
  G.time += dt;

  // Update timers
  if(G.hurtFlash > 0) G.hurtFlash = Math.max(0, G.hurtFlash - dt * 2.5);
  if(G.bossCardT > 0) G.bossCardT = Math.max(0, G.bossCardT - dt);
  if(G.survChatT > 0){ G.survChatT -= dt; if(G.survChatT <= 0) G.survChatMsg = null; }
  if(G.survEdgeGlow > 0) G.survEdgeGlow = Math.max(0, G.survEdgeGlow - dt * 0.5);
  if(G.survStreakT > 0) G.survStreakT = Math.max(0, G.survStreakT - dt * 0.3);
  if(G.survScorePulse > 0) G.survScorePulse = Math.max(0, G.survScorePulse - dt * 2);
  if(G.waveBanner > 0) G.waveBanner = Math.max(0, G.waveBanner - dt);
  if(G.waveBreakT > 0) G.waveBreakT = Math.max(0, G.waveBreakT - dt);
  if(G.combo.t > 0) G.combo.t = Math.max(0, G.combo.t - dt);
  if(weaponSwitchT > 0) weaponSwitchT = Math.max(0, weaponSwitchT - dt * 3);
  if(G.tutorial && G.tutorial.mini.splashT > 0)
    G.tutorial.mini.splashT = Math.max(0, G.tutorial.mini.splashT - dt);
  if(G.tutorial && G.tutorial.coinMsgT > 0)
    G.tutorial.coinMsgT = Math.max(0, G.tutorial.coinMsgT - dt);

  // Ghost HP follows down
  if(ghostHp > G.player.hp) ghostHp = lerp(ghostHp, G.player.hp, 1 - Math.exp(-2 * dt));
  else ghostHp = G.player.hp;

  updateParticles(dt);
  updateTweens(dt);
  updateFloatingTexts(dt);
  updateScreenShake(dt);

  g.save();
  g.translate(screenShake.x, screenShake.y);

  g.clearRect(0, 0, VW, VH);
  drawBackground(G.time);

  if(!G.showHelp){
    drawHUD();
    drawMiniTutorial();
    drawTankDismountPrompt();
  } else {
    drawHelpScreen();
  }

  drawParticles();
  drawFloatingTexts();

  // ──────────── SUBTLE SCANLINE OVERLAY ────────────
  g.globalAlpha = 0.025;
  g.fillStyle = '#000';
  for(let sy = 0; sy < VH; sy += 3){
    g.fillRect(0, sy, VW, 1);
  }
  g.globalAlpha = 1;

  // ──────────── ANIMATED BORDER GLOW ────────────
  const borderPulse = 0.15 + Math.sin(G.time * 2) * 0.08;
  g.strokeStyle = colorWithAlpha('#00e5ff', borderPulse);
  g.lineWidth = 1;
  g.strokeRect(0.5, 0.5, VW - 1, VH - 1);

  // Corner accent lights
  const cornerGlow = 0.3 + Math.sin(G.time * 3) * 0.15;
  g.fillStyle = colorWithAlpha('#00e5ff', cornerGlow);
  g.fillRect(0, 0, 2, 20); g.fillRect(0, 0, 20, 2);
  g.fillRect(VW-2, 0, 2, 20); g.fillRect(VW-20, 0, 20, 2);
  g.fillRect(0, VH-20, 2, 20); g.fillRect(0, VH-2, 20, 2);
  g.fillRect(VW-2, VH-20, 2, 20); g.fillRect(VW-20, VH-2, 20, 2);

  g.restore();

  requestAnimationFrame(loop);
}

// ═══════════════════════════════════════════════════════════════
// CONTROLS
// ═══════════════════════════════════════════════════════════════
function btn(id, fn){ document.getElementById(id).onclick = fn; }

btn('btnReset', () => {
  G = makeG(); window.G = G; weaponIdx = 0;
  panelSlideIn = 0; ghostHp = 3; scoreDisplay = 0;
  particles.length = 0;
});

btn('btnHurt', () => {
  G.hurtFlash = 1.5;
  const dmg = 25;
  G.player.hp = Math.max(0, G.player.hp - dmg);
  addScreenShake(1.2);
  addFloatingText(VW/2 + (Math.random()-0.5)*60, VH/2 - 20, '-' + dmg, '#ff2d55', {
    size: 24, vy: -80, glow: true
  });
  spawnParticles(VW/2, VH/2, '#ff2d55', 15, {speed: 120, life: 0.8, glow: true});
});

btn('btnKill', () => {
  G.lives = Math.max(0, G.lives - 1);
  if(G.lives === 0){
    G.hurtFlash = 2;
    spawnParticles(VW/2, VH/2, '#ff0000', 30, {speed: 150, life: 1.2, glow: true, size: 4});
  }
});

btn('btnLastLife', () => {
  G.lives = 1;
  G.player.hp = 15;
  G.hurtFlash = 0.8;
});

btn('btnHeal', () => {
  const heal = 30;
  G.player.hp = Math.min(G.player.maxHp, G.player.hp + heal);
  addFloatingText(150, 40, '+' + heal, '#39ff14', {size: 18, vy: -50, glow: true});
  spawnParticles(110, 30, '#39ff14', 10, {speed: 60, life: 0.5, glow: true, size: 2});
});

btn('btnGodMode', () => {
  G.godMode = !G.godMode;
  document.getElementById('btnGodMode').classList.toggle('active', G.godMode);
  if(G.godMode){
    G.player.hp = G.player.maxHp;
    G.player.armor = G.player.maxArmor;
    spawnParticles(VW - 56, VH - 20, '#39ff14', 20, {speed: 80, life: 0.8, glow: true});
  }
});

btn('btnBoss', () => {
  if(G.boss){
    // Damage boss
    const dmg = Math.floor(Math.random() * 150) + 50;
    G.boss.hp = Math.max(0, G.boss.hp - dmg);
    addFloatingText(VW/2 + (Math.random()-0.5)*100, VH - 60, '-' + dmg, '#ff6b35', {
      size: 18, vy: -70, glow: true
    });
    addScreenShake(0.5);
    spawnParticles(VW/2, VH - 30, '#ff6b35', 10, {speed: 80, life: 0.5, glow: true});
    if(G.boss.hp <= 0){
      G.boss = null; G.bossTriggered = false;
      G.score += 5000;
      G.survScorePulse = 1;
      addFloatingText(VW/2, VH/2, 'BOSS DEFEATED!', '#ffd700', {
        size: 24, vy: -40, glow: true, life: 2
      });
      spawnParticles(VW/2, VH/2, '#ffd700', 50, {speed: 200, life: 1.5, glow: true, size: 5});
      addScreenShake(2);
    }
  } else {
    G.boss = { state: 'fight', hp: 800, maxHp: 1000, nameKey: 'boss.name' };
    G.bossTriggered = true; G.bossCardT = 3.2;
    addScreenShake(1.5);
    spawnParticles(VW/2, VH/2, '#ff6b35', 40, {speed: 200, life: 1.5, glow: true, size: 5});
  }
});

btn('btnCompanion', () => {
  G.companionActive = !G.companionActive;
  document.getElementById('btnCompanion').classList.toggle('active', G.companionActive);
  if(G.companionActive)
    spawnParticles(100, VH - 30, '#b44dff', 15, {speed: 60, life: 0.6, glow: true});
});

btn('btnChat', () => {
  if(G.survChatMsg){ G.survChatMsg = null; return; }
  G.survChatMsg = 'You cannot defeat me, hero!';
  G.survChatT = 10; G.survChatSide = 'enemy';
});

btn('btnCombo', () => {
  G.combo = { t: 2.2, n: G.combo.n >= 10 ? 1 : G.combo.n + 2 };
  comboScale.v = 1.8;
  tween(comboScale, {v: 1}, 0.5, ease.outElastic);
  const bonusPts = G.combo.n * 100;
  G.score += bonusPts;
  addFloatingText(VW - 91, 115, '+' + bonusPts, '#ffaa44', {
    size: 14, vy: -50, glow: true, life: 1
  });
  spawnParticles(VW - 91, 100, '#ff6b35', 15, {speed: 100, life: 0.6, glow: true, size: 3});
});

btn('btnSurvival', () => {
  G.mode = 'survival'; G.wave = 5; G.waveBanner = 2.5; G.waveBreakT = 0;
  G.survEdgeGlow = 0.6; G.survStreak = 12; G.survStreakT = 3; G.survScorePulse = 1;
  document.getElementById('btnSurvival').classList.add('active');
  document.getElementById('btnArcade').classList.remove('active');
  spawnParticles(VW/2, VH/2, '#ffa500', 25, {speed: 150, life: 1, glow: true, size: 4});
});

btn('btnArcade', () => {
  G.mode = 'arcade'; G.wave = 0; G.waveBanner = 0;
  G.survEdgeGlow = 0; G.survStreak = 0; G.survChatMsg = null;
  document.getElementById('btnArcade').classList.add('active');
  document.getElementById('btnSurvival').classList.remove('active');
});

btn('btnPickup', () => {
  if(G.pickups.length > 0){ G.pickups = []; return; }
  const types = ['mg','spread','rocket','flame','grenades','homing'];
  G.pickups = [{ x: G.player.x+80, y: G.player.y, type: types[Math.floor(Math.random()*types.length)], dead: false }];
});

btn('btnWeapon', () => {
  weaponIdx = (weaponIdx + 1) % weaponList.length;
  G.player.weapon = weaponList[weaponIdx];
  G.player.ammo = WEAPONS[G.player.weapon].ammo;
  weaponSwitchT = 1.5;
  const wc = WEAPONS[G.player.weapon].color;
  addFloatingText(VW - 110, 70, tr(WEAPONS[G.player.weapon].nameKey), wc, {
    size: 16, vy: -40, glow: true, life: 1
  });
  spawnParticles(VW - 110, 50, wc, 12, {speed: 70, life: 0.5, glow: true, size: 3});
  addScreenShake(0.3);
});

btn('btnScore', () => {
  const pts = Math.floor(Math.random() * 500) + 100;
  G.score += pts;
  G.survScorePulse = 1;
  G.globalCoins += Math.floor(Math.random() * 5) + 1;
  addFloatingText(VW/2, 50, '+' + pts, '#ffd700', {
    size: 20, vy: -60, glow: true
  });
  spawnParticles(VW/2, 30, '#ffd700', 8, {speed: 50, life: 0.4, glow: true, size: 2});
});

btn('btnTutorial', () => {
  G.showTutorial = !G.showTutorial;
  if(G.showTutorial && G.tutorial.mini.step >= 9){
    G.tutorial.mini = { step: 0, finished: false, splashT: 0 };
  }
  G.showHelp = false; G.showTankDismount = false;
  document.getElementById('btnTutorial').classList.toggle('active', G.showTutorial);
});

btn('btnTutorialStep', () => {
  if(!G.showTutorial) return;
  const m = G.tutorial.mini;
  m.splashT = 0.55;
  if(m.step < 9){
    m.step++;
    if(m.step >= 9){ m.finished = true; G.tutorial.coinMsgT = 5; }
    spawnParticles(VW/2, VH/2, '#00e5ff', 10, {speed: 60, life: 0.4, glow: true});
  }
});

btn('btnTankDismount', () => {
  G.showTankDismount = !G.showTankDismount;
  G.showTutorial = false; G.showHelp = false;
  document.getElementById('btnTankDismount').classList.toggle('active', G.showTankDismount);
});

btn('btnHelp', () => {
  G.showHelp = !G.showHelp;
  G.showTutorial = false; G.showTankDismount = false;
  document.getElementById('btnHelp').classList.toggle('active', G.showHelp);
});

document.getElementById('selMode').onchange = function(){
  G.mode = this.value;
  if(this.value === 'survival'){
    G.wave = 1; G.waveBanner = 2;
  } else {
    G.wave = 0; G.waveBanner = 0;
  }
};

// Start
requestAnimationFrame(loop);
})();
