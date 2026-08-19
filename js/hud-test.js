(function(){
  'use strict';

  const canvas = document.getElementById('c');
  const g = canvas.getContext('2d');
  const VW = 960, VH = 540;
  g.imageSmoothingEnabled = false;

  const keyKeyboardImg = new Image();
  keyKeyboardImg.src = 'assets/ui/key_keyboard01.png';
  const keyKeyboardSpaceImg = new Image();
  keyKeyboardSpaceImg.src = 'assets/ui/key_keyboard01_space.png';

  const C = {
    ink:        '#07090d',
    panel:      'rgba(7,10,15,0.90)',
    panelSoft:  'rgba(10,14,20,0.78)',
    inset:      'rgba(3,5,8,0.92)',
    gold:       '#e8b84a',
    goldHi:     '#ffe08a',
    goldDim:    '#8a6a28',
    brass:      '#c4922a',
    sand:       '#d4a574',
    white:      '#f3eee3',
    mute:       '#8b93a0',
    dim:        '#5a6270',
    hp:         '#ff4458',
    hpHi:       '#ff9aa4',
    hpDark:     '#6a1520',
    cyan:       '#4ae0ff',
    mint:       '#9aff8a',
    violet:     '#c26cff',
    danger:     '#ff2f3a',
    warn:       '#ff8a3a'
  };

  const WEAPON_META = {
    pistol:   {accent:'#7ad0ff', type:'pistol'},
    mg:       {accent:'#ffe76a', type:'mg'},
    spread:   {accent:'#68efff', type:'spread'},
    rocket:   {accent:'#ff6845', type:'rocket'},
    flame:    {accent:'#ff9a38', type:'flame'},
    grenades: {accent:'#9aff8a', type:'grenades'},
    homing:   {accent:'#c26cff', type:'homing'}
  };

  function ir(v){ return Math.round(v); }

  function textScale(){ return 1; }

  function text(str, x, y, size, color, align, bold){
    g.font = (bold===false?'':'bold ') + Math.round(size*0.65*textScale()) + 'px "Press Start 2P","LanaPixel","Courier New",monospace';
    g.textAlign = align||'left';
    g.fillStyle = '#000';
    g.fillText(str, x+1, y+1);
    g.fillStyle = color||'#fff';
    g.fillText(str, x, y);
  }

  function measure(str, size, bold){
    g.font = (bold===false?'':'bold ') + Math.round(size*0.65*textScale()) + 'px "Press Start 2P","LanaPixel","Courier New",monospace';
    return g.measureText(str).width;
  }

  function fill(x,y,w,h,color){
    if(w<=0||h<=0) return;
    g.fillStyle = color;
    g.fillRect(ir(x), ir(y), ir(w), ir(h));
  }

  function scanlines(x,y,w,h,a){
    g.save();
    g.fillStyle = 'rgba(0,0,0,'+(a==null?0.10:a)+')';
    const yy = ir(y), hh = ir(h), xx = ir(x), ww = ir(w);
    for(let i=0;i<hh;i+=2) g.fillRect(xx, yy+i, ww, 1);
    g.restore();
  }

  function chamferFill(x,y,w,h,cut,color){
    x=ir(x); y=ir(y); w=ir(w); h=ir(h); cut=ir(cut);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x+cut,y); g.lineTo(x+w-cut,y); g.lineTo(x+w,y+cut);
    g.lineTo(x+w,y+h-cut); g.lineTo(x+w-cut,y+h); g.lineTo(x+cut,y+h);
    g.lineTo(x,y+h-cut); g.lineTo(x,y+cut); g.closePath();
    g.fill();
  }

  function chamferStroke(x,y,w,h,cut,color,alpha){
    x=ir(x); y=ir(y); w=ir(w); h=ir(h); cut=ir(cut);
    g.save();
    g.globalAlpha = alpha==null?1:alpha;
    g.strokeStyle = color;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x+cut+0.5,y+0.5); g.lineTo(x+w-cut-0.5,y+0.5); g.lineTo(x+w-0.5,y+cut+0.5);
    g.lineTo(x+w-0.5,y+h-cut-0.5); g.lineTo(x+w-cut-0.5,y+h-0.5); g.lineTo(x+cut+0.5,y+h-0.5);
    g.lineTo(x+0.5,y+h-cut-0.5); g.lineTo(x+0.5,y+cut+0.5); g.closePath();
    g.stroke();
    g.restore();
  }

  function brackets(x,y,w,h,len,color,alpha){
    x=ir(x); y=ir(y); w=ir(w); h=ir(h); len=ir(len);
    g.save();
    g.globalAlpha = alpha==null?0.9:alpha;
    g.fillStyle = color;
    fill(x,y,len,1,color); fill(x,y,1,len,color);
    fill(x+w-len,y,len,1,color); fill(x+w-1,y,1,len,color);
    fill(x,y+h-1,len,1,color); fill(x,y+h-len,1,len,color);
    fill(x+w-len,y+h-1,len,1,color); fill(x+w-1,y+h-len,1,len,color);
    g.restore();
  }

  function rivet(x,y,lit){
    fill(x,y,3,3, lit?'#c8b27a':'#3a414c');
    fill(x+1,y+1,1,1, lit?'#fff4c8':'#8b93a0');
  }

  function hudPanel(x, y, w, h, accent, opts){
    opts = opts||{};
    const cut = opts.cut==null?6:opts.cut;
    const fillCol = opts.fill||C.panel;
    chamferFill(x,y,w,h,cut,fillCol);
    if(opts.grad!==false){
      g.save();
      const bg=g.createLinearGradient(x,y,x,y+h);
      bg.addColorStop(0,'rgba(255,255,255,0.045)');
      bg.addColorStop(0.18,'rgba(255,255,255,0)');
      bg.addColorStop(1,'rgba(0,0,0,0.18)');
      g.fillStyle=bg;
      g.beginPath();
      g.moveTo(x+cut,y); g.lineTo(x+w-cut,y); g.lineTo(x+w,y+cut);
      g.lineTo(x+w,y+h-cut); g.lineTo(x+w-cut,y+h); g.lineTo(x+cut,y+h);
      g.lineTo(x,y+h-cut); g.lineTo(x,y+cut); g.closePath();
      g.fill();
      g.restore();
    }
    scanlines(x+cut,y+1,w-cut*2,h-2,0.09);
    chamferStroke(x,y,w,h,cut,accent, opts.borderA==null?0.72:opts.borderA);
    fill(x+cut, y+1, w-cut*2, 1, 'rgba(255,255,255,0.14)');
    fill(x+cut, y+h-2, w-cut*2, 1, 'rgba(0,0,0,0.28)');
    if(opts.rail){
      const rw = opts.railW||4;
      fill(x+2, y+cut, rw, h-cut*2, accent);
      fill(x+2, y+cut, 1, h-cut*2, 'rgba(255,255,255,0.28)');
    }
    if(opts.brackets!==false){
      brackets(x+3,y+3,w-6,h-6,7, opts.bracket||'#ffffff', 0.55);
    }
    if(opts.rivets){
      rivet(x+7,y+7,true);
      rivet(x+w-10,y+h-10,false);
    }
    if(opts.pulse){
      g.save();
      g.globalAlpha = opts.pulse;
      chamferStroke(x+1,y+1,w-2,h-2,Math.max(3,cut-1), C.danger, 1);
      g.restore();
    }
  }

  function segmentedBar(x,y,w,h,value,max,color,opts){
    opts = opts||{};
    const ratio = max>0?Math.max(0,Math.min(1,value/max)):0;
    const segments = opts.segments||12;
    const gap = opts.gap==null?2:opts.gap;
    fill(x-1,y-1,w+2,h+2, opts.back||'rgba(5,8,14,0.72)');
    fill(x,y,w,1,'rgba(255,255,255,0.06)');
    for(let i=0;i<segments;i++){
      const sx = x + i*(w/segments);
      const sw = w/segments - gap;
      const active = (i+0.5)/segments <= ratio;
      const warn = opts.warnAt!=null && ratio<=opts.warnAt;
      const col = active ? (warn?C.danger:color) : (opts.empty||'rgba(80,90,105,0.22)');
      fill(sx,y,sw,h,col);
      if(active){
        fill(sx+1,y+1,Math.max(0,sw-2), Math.max(1,Math.floor(h*0.28)), 'rgba(255,255,255,0.38)');
      }
    }
  }

  function pipMeter(x,y,count,filled,on,off,gap){
    gap = gap==null?3:gap;
    for(let i=0;i<count;i++){
      const px = x+i*11;
      fill(px,y,9,7, i<filled?on:(off||'rgba(80,90,105,0.28)'));
      if(i<filled) fill(px+1,y+1,7,2,'rgba(255,255,255,0.35)');
    }
  }

  function drawPixelHeart(x,y,filled,pulse){
    g.save();
    g.translate(ir(x), ir(y));
    const body = filled ? (pulse? mixPulse('#ff2a2a', C.hp, pulse) : C.hp) : 'rgba(90,98,110,0.38)';
    g.fillStyle = filled ? '#3a0810' : 'rgba(20,24,30,0.55)';
    g.fillRect(1,0,6,2); g.fillRect(9,0,6,2);
    g.fillRect(0,2,16,7); g.fillRect(1,9,14,3); g.fillRect(3,12,10,2); g.fillRect(5,14,6,2);
    g.fillStyle = body;
    g.fillRect(2,1,4,2); g.fillRect(10,1,4,2);
    g.fillRect(1,3,14,6); g.fillRect(2,9,12,3); g.fillRect(4,12,8,2); g.fillRect(6,14,4,1);
    if(filled){
      g.fillStyle = C.hpHi;
      g.fillRect(3,3,3,3);
    }
    g.restore();
  }

  function mixPulse(a,b,t){
    return t>0.5?a:b;
  }

  function drawScoreStar(x,y){
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle = '#8a5a12';
    g.fillRect(6,0,4,16); g.fillRect(0,6,16,4);
    g.fillRect(2,2,12,12);
    g.fillStyle = C.gold;
    g.fillRect(7,1,2,14); g.fillRect(1,7,14,2);
    g.fillRect(3,3,10,10);
    g.fillStyle = C.goldHi;
    g.fillRect(6,5,4,6); g.fillRect(5,6,6,4);
    g.restore();
  }

  function drawWeaponIcon(x,y,color,type){
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle = '#d8e1e8';
    if(type==='rocket'){
      g.fillRect(0,5,18,5); g.fillStyle=color; g.fillRect(14,3,7,9);
      g.fillStyle='#59636d'; g.fillRect(4,10,5,4);
      g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(2,6,6,2);
    } else if(type==='spread'){
      g.fillRect(0,5,14,5); g.fillStyle=color;
      g.fillRect(12,1,8,2); g.fillRect(12,5,10,2); g.fillRect(12,9,8,2);
      g.fillStyle='#59636d'; g.fillRect(5,10,5,4);
    } else if(type==='flame'){
      g.fillRect(0,5,16,5); g.fillStyle='#59636d'; g.fillRect(4,10,5,4);
      g.fillStyle=color; g.fillRect(16,3,5,8); g.fillRect(20,5,4,4); g.fillRect(23,6,3,2);
    } else if(type==='mg'){
      g.fillRect(0,4,20,5); g.fillStyle=color; g.fillRect(15,2,9,3);
      g.fillStyle='#59636d'; g.fillRect(5,9,5,5); g.fillRect(12,9,3,3);
      g.fillStyle='#9aa3ab'; g.fillRect(2,3,10,2);
    } else if(type==='grenades'){
      g.fillRect(7,0,6,3); g.fillRect(11,2,5,2);
      g.fillStyle=color; g.fillRect(3,4,13,11); g.fillRect(5,2,9,15);
      g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(6,5,3,7);
    } else if(type==='homing'){
      g.fillRect(0,5,18,5); g.fillStyle=color; g.fillRect(14,3,7,9); g.fillRect(18,0,5,4);
      g.fillStyle='#59636d'; g.fillRect(4,10,5,4);
    } else {
      g.fillRect(3,5,15,5); g.fillStyle=color; g.fillRect(16,3,7,3);
      g.fillStyle='#59636d'; g.fillRect(7,10,5,5);
      g.fillStyle='rgba(255,255,255,0.3)'; g.fillRect(5,6,6,2);
    }
    g.restore();
  }

  function drawGrenadeIcon(x,y,color){
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle='#d6dde3'; g.fillRect(7,0,6,3); g.fillRect(11,2,5,2);
    g.fillStyle=color; g.fillRect(3,4,13,11); g.fillRect(5,2,9,15);
    g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(6,5,3,7);
    g.restore();
  }

  function drawCoinIcon(x,y){
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle='#8a5a12';
    g.fillRect(1,0,12,16); g.fillRect(0,2,14,12);
    g.fillStyle=C.gold;
    g.fillRect(2,1,10,14); g.fillRect(1,3,12,10);
    g.fillStyle=C.goldHi;
    g.fillRect(4,3,6,10); g.fillRect(3,5,8,6);
    g.fillStyle='#8a5a12';
    g.fillRect(6,5,2,6);
    g.restore();
  }

  function drawInfinity(x,y,color){
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle = color||C.white;
    g.fillRect(1,0,3,2); g.fillRect(8,0,3,2);
    g.fillRect(0,2,2,5); g.fillRect(4,2,4,5); g.fillRect(10,2,2,5);
    g.fillRect(1,7,3,2); g.fillRect(8,7,3,2);
    g.restore();
  }

  function drawJetpackIcon(x,y,color){
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle='#8a93a0'; g.fillRect(4,0,10,3); g.fillRect(2,3,14,8);
    g.fillStyle=color; g.fillRect(3,11,4,5); g.fillRect(11,11,4,5);
    g.fillStyle='#ffe08a'; g.fillRect(4,14,2,3); g.fillRect(12,14,2,3);
    g.restore();
  }

  function drawHomingIcon(x,y,color){
    drawWeaponIcon(x,y,color,'homing');
  }

  function drawPixelLock(x,y,size,color,highlight){
    g.save();
    g.translate(ir(x-size/2), ir(y-size/2));
    g.fillStyle=highlight; g.fillRect(6,0,size-12,7); g.fillRect(0,7,size,5);
    g.fillStyle=color; g.fillRect(4,4,size-8,7); g.fillRect(0,7,size,size-7);
    g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(0,7,size,2);
    g.fillStyle=highlight; g.fillRect(size/2-3,11,6,6); g.fillRect(size/2-6,14,12,5);
    g.restore();
  }

  function iconWell(x,y,s,accent){
    fill(x,y,s,s,C.inset);
    fill(x,y,s,1,'rgba(0,0,0,0.45)');
    fill(x,y+s-1,s,1,'rgba(255,255,255,0.08)');
    g.save();
    g.strokeStyle = accent;
    g.globalAlpha = 0.45;
    g.strokeRect(x+0.5,y+0.5,s-1,s-1);
    g.restore();
  }

  function microLabel(str, x, y, color){
    text(str, x, y, 8, color||C.goldDim, 'left');
  }

  const FAKE_TR = {
    'hud.coinsTotal': 'TOTAL',
    'hud.wave': 'WAVE {number}',
    'hud.bossWave': 'BOSS WAVE',
    'hud.getReady': 'GET READY',
    'hud.chain': '{count}x CHAIN',
    'hud.god': 'GOD',
    'boss.warning': 'WARNING',
    'boss.name': 'LEVIATHAN',
    'boss.taunt1': 'You dare approach?',
    'boss.taunt2': 'Prepare to drown.',
    'boss.taunt3': 'No mercy.',
    'boss.taunt4': 'Die.',
    'vehicle.weapon': 'CANNON',
    'portal.enter': 'ENTER PORTAL',
    'dialogue.enemyName': 'ENEMY',
    'dialogue.heroName': 'HERO',
    'hud.guided': 'HOMING x{count}',
    'hud.grenade': 'GRENADE x{count}',
    'pickup.jetpack': 'JETPACK',
    'pickup.jetpackHelp': 'PRESS ↑ TO FLY',
    'mission.label': 'MISSION {number}',
    'mission.name': 'DESERT STORM',
    'mission.start': 'START',
    'weapon.pistol': 'PISTOL',
    'weapon.mg': 'M.GUN',
    'weapon.spread': 'SPREAD',
    'weapon.rocket': 'ROCKET',
    'weapon.flame': 'FLAME',
    'weapon.grenades': 'GRENADE',
    'weapon.homing': 'HOMING',
    'surv.taunt.0': 'Bring it on!',
    'surv.hint.0': 'Collect coins for lives!',
    'hud.lastLife': 'LAST LIFE',
    'hud.score': 'SCORE',
    'hud.ammo': 'AMMO',
    'hud.nearby': 'NEARBY',
    'hud.wallet': 'FUNDS'
  };
  function tr(key, vars){
    let s = FAKE_TR[key] || key;
    if(vars) for(const k in vars) s = s.replace('{'+k+'}', vars[k]);
    return s;
  }

  const WEAPONS = {
    pistol: {nameKey:'weapon.pistol', ammo:999, firing:{interval:0.18}},
    mg: {nameKey:'weapon.mg', ammo:200, firing:{interval:0.07}},
    spread: {nameKey:'weapon.spread', ammo:80, firing:{interval:0.22}},
    rocket: {nameKey:'weapon.rocket', ammo:30, firing:{interval:0.45}},
    flame: {nameKey:'weapon.flame', ammo:150, firing:{interval:0.05}},
    grenades: {nameKey:'weapon.grenades', ammo:20, firing:{interval:0.8}},
    homing: {nameKey:'weapon.homing', ammo:24, firing:{interval:0.6}}
  };

  function specialAmmo(charId, base){ return base; }

  const weaponList = ['pistol','mg','spread','rocket','flame','grenades','homing'];
  let weaponIdx = 0;

  function makeG(){
    return {
      time: 0,
      score: 12450,
      lives: 3,
      coins: 7,
      COINS_PER_LIFE: 10,
      globalCoins: 342,
      mode: 'arcade',
      characterId: 'juan_p',
      hurtFlash: 0,
      godMode: false,
      bossCardT: 0,
      bannerT: 5,
      jetpackNoticeT: 0,
      camX: 0,
      combo: {t:0, n:0},
      comboPunch: 0,
      player: {
        x: 1200, y: 420,
        weapon: 'pistol',
        ammo: 999,
        inSlug: null,
        jetpackT: 0,
        homingMissiles: 0,
        grenades: 4,
        characterId: 'juan_p'
      },
      pickups: [],
      boss: null,
      bossTriggered: false,
      bossHpShown: 0,
      bossHpGhost: 0,
      survEdgeGlow: 0,
      survWaveClearT: 0,
      survStreak: 0,
      survStreakT: 0,
      survScorePulse: 0,
      wave: 0,
      waveBanner: 0,
      waveBreakT: 0,
      isBossWave: false,
      survChatMsg: null,
      survChatT: 0,
      survChatSide: 'enemy',
      survChatPortrait: 0,
      companionActive: false,
      companionT: 38,
      showTutorial: false,
      showHelp: false,
      showTankDismount: false,
      tutorial: {
        mini: { step: 0, finished: false, splashT: 0 },
        coinMsgT: 0,
        completed: {}
      }
    };
  }

  let G = makeG();
  window.G = G;

  function weaponAccentOf(p){
    if(p.inSlug) return '#9aff8a';
    const meta = WEAPON_META[p.weapon] || WEAPON_META.pistol;
    let accent = meta.accent;
    const activeWeapon = !p.inSlug && WEAPONS[p.weapon];
    if(activeWeapon && p.weapon!=='pistol' && p.ammo <= activeWeapon.ammo * 0.2 && Math.floor(G.time*7)%2===0)
      accent = C.danger;
    return accent;
  }

  function drawWallet(){
    const w = 132, h = 28;
    const x = VW - 14 - w, y = 12;
    hudPanel(x,y,w,h,C.gold,{cut:5, rail:true, railW:3, rivets:false, brackets:true});
    drawCoinIcon(x+10, y+6);
    microLabel(tr('hud.wallet'), x+30, y+11, C.goldDim);
    text(String(G.globalCoins).padStart(6,'0'), x+w-10, y+20, 10, C.goldHi, 'right');
  }

  function drawGodBadge(){
    if(!G.godMode) return;
    const w=70,h=20;
    const x = VW-14-132-8-w, y=16;
    const pulse = 0.55+Math.abs(Math.sin(G.time*4))*0.45;
    hudPanel(x,y,w,h,C.mint,{cut:4, fill:'rgba(8,28,16,0.88)', brackets:false});
    g.save(); g.globalAlpha = pulse;
    text(tr('hud.god'), x+w/2, y+14, 10, C.mint, 'center');
    g.restore();
  }

  function drawPlayerCard(){
    const w=268, h=76;
    const x=12, y=VH-12-h;
    const lastLife = G.lives===0;
    const pulse = lastLife ? 0.35+Math.abs(Math.sin(G.time*6))*0.65 : 0;
    hudPanel(x,y,w,h, lastLife?C.danger:C.gold, {
      cut:6, rail:true, railW:4, rivets:true,
      pulse: lastLife?pulse*0.85:0,
      fill: lastLife?'rgba(28,8,10,0.90)':C.panel
    });

    microLabel(tr('hud.score'), x+16, y+13, lastLife?'#a86868':C.goldDim);
    drawScoreStar(x+16, y+22);
    const scoreCol = lastLife ? '#ffd0a8' : C.goldHi;
    text(String(G.score).padStart(7,'0'), x+38, y+36, 16, scoreCol);

    const shown = lastLife ? 3 : Math.max(1, Math.min(5, G.lives));
    const hx0 = x+w-18-16;
    for(let i=0;i<shown;i++){
      const filled = lastLife ? i===0 : i < G.lives;
      if(lastLife && i===0) g.globalAlpha = 0.40+Math.abs(Math.sin(G.time*7))*0.60;
      drawPixelHeart(hx0 - i*20, y+14, filled, lastLife && i===0 ? pulse : 0);
      g.globalAlpha = 1;
    }
    if(lastLife){
      text(tr('hud.lastLife'), x+w-12, y+46, 8, C.danger, 'right');
    }

    const coins = Math.max(0, Math.min(G.COINS_PER_LIFE, G.coins));
    const barX = x+16, barY = y+52;
    drawPixelHeart(barX, barY-2, true);
    pipMeter(barX+22, barY+3, G.COINS_PER_LIFE, coins, C.gold, 'rgba(80,90,105,0.25)', 3);
    text(G.coins+'/'+G.COINS_PER_LIFE, barX+22+G.COINS_PER_LIFE*11+4, barY+10, 8, C.gold);
  }

  function drawWeaponCard(){
    const p = G.player;
    const accent = weaponAccentOf(p);
    const w=268, h=76;
    const x=VW-12-w, y=VH-12-h;
    const low = !p.inSlug && p.weapon!=='pistol' && WEAPONS[p.weapon] && p.ammo <= WEAPONS[p.weapon].ammo*0.2;
    hudPanel(x,y,w,h, accent, {
      cut:6, rail:true, railW:4, rivets:true,
      pulse: low && Math.floor(G.time*7)%2===0 ? 0.55 : 0
    });

    iconWell(x+14, y+12, 30, accent);
    drawWeaponIcon(x+18, y+19, accent, p.inSlug?'rocket':p.weapon);

    const name = p.inSlug ? tr('vehicle.weapon') : tr(WEAPONS[p.weapon].nameKey);
    microLabel(p.inSlug?'VEHICLE':tr('hud.ammo'), x+52, y+15, C.goldDim);
    text(name, x+52, y+32, 12, accent);

    if(p.inSlug){
      const hp = p.inSlug.hp, max = p.inSlug.maxHp;
      segmentedBar(x+52, y+40, 150, 8, hp, max, C.mint, {segments:12, warnAt:0.35});
      text(String(hp)+'/'+String(max), x+w-12, y+32, 11, C.mint, 'right');
    } else {
      const weapon = WEAPONS[p.weapon];
      const max = weapon.ammo;
      const ammo = p.weapon==='pistol' ? max : Math.max(0,p.ammo);
      if(p.weapon==='pistol'){
        drawInfinity(x+w-30, y+20, C.white);
      } else {
        text(String(ammo), x+w-12, y+32, 14, low?C.danger:C.white, 'right');
      }
      segmentedBar(x+52, y+40, 150, 8, ammo, max, accent, {segments:14, warnAt:0.2});
    }

    const chipY = y+58;
    let cx = x+52;
    cx = drawSecondaryChip(cx, chipY, 'G', p.grenades, C.mint);
    if(p.homingMissiles>0) cx = drawSecondaryChip(cx+8, chipY, 'T', p.homingMissiles, C.cyan);
    if(p.jetpackT>0) drawSecondaryChip(cx+8, chipY, 'J', Math.ceil(p.jetpackT), C.warn);
  }

  function drawSecondaryChip(x,y,tag,count,color){
    const label = tag+' '+String(Math.max(0,count)).padStart(2,'0');
    const w = Math.ceil(measure(label,8))+10;
    fill(x, y-1, w, 12, 'rgba(0,0,0,0.35)');
    fill(x, y-1, 2, 12, color);
    text(label, x+6, y+8, 8, color);
    return x+w;
  }

  function drawCompanion(){
    if(!G.companionActive) return;
    const x=12, w=220, h=30;
    const y=VH-12-76-8-h;
    const remain = Math.max(0, G.companionT);
    const prog = remain/60;
    hudPanel(x,y,w,h, C.violet, {cut:5, rail:true, railW:3, brackets:true});
    fill(x+10, y+6, 18, 18, '#1b1524');
    fill(x+12, y+3, 10, 6, '#2a2e38');
    fill(x+13, y+11, 3, 3, '#7cff6a');
    fill(x+18, y+11, 3, 3, '#7cff6a');
    fill(x+14, y+16, 8, 2, '#5a6270');
    text('MARQUIS', x+34, y+13, 8, '#e6d2ff');
    text(String(Math.ceil(remain)).padStart(2,'0')+'s', x+w-10, y+13, 8, C.white, 'right');
    segmentedBar(x+34, y+18, 172, 5, remain, 60, C.violet, {segments:16, gap:2});
  }

  function drawPickupToast(){
    if(G.pickups.length<=0) return;
    const pickup = G.pickups[0];
    const isWeapon = !!WEAPONS[pickup.type];
    const color = pickup.type==='homing'?C.cyan:pickup.type==='grenades'?C.mint:pickup.type==='jetpack'?C.warn:'#ffe76a';
    const w=268, h=34;
    const x=VW-12-w;
    let y=VH-12-76-8-h;
    if(G.combo.t>0 && G.combo.n>=2) y -= 34;
    hudPanel(x,y,w,h,color,{cut:5, rail:true, railW:3});
    if(isWeapon) drawWeaponIcon(x+12, y+9, color, pickup.type);
    else if(pickup.type==='jetpack') drawJetpackIcon(x+12, y+8, color);
    else drawGrenadeIcon(x+12, y+8, color);
    microLabel(tr('hud.nearby'), x+40, y+12, color);
    const label = isWeapon ? tr(WEAPONS[pickup.type].nameKey)
      : (pickup.type==='homing'?tr('hud.guided',{count:10})
      : pickup.type==='jetpack'?tr('pickup.jetpack')
      : tr('hud.grenade',{count:6}));
    text(label, x+40, y+24, 11, color);
    if(isWeapon){
      text(tr(WEAPONS[G.player.weapon].nameKey), x+w-12, y+24, 8, C.mute, 'right');
    }
  }

  function drawCombo(){
    if(!(G.combo.t>0 && G.combo.n>=2)) return;
    const w=268, h=26;
    const x=VW-12-w;
    const y=VH-12-76-8-h;
    const punch = 1 + G.comboPunch*0.18;
    const accent = G.combo.n>=10?C.violet:G.combo.n>=6?C.cyan:'#68efff';
    g.save();
    g.translate(x+w/2, y+h/2);
    g.scale(punch, punch);
    g.translate(-(x+w/2), -(y+h/2));
    hudPanel(x,y,w,h,accent,{cut:5, rail:true, railW:3});
    text(tr('hud.chain',{count:G.combo.n}), x+14, y+18, 11, '#bcefff');
    segmentedBar(x+148, y+10, 106, 6, G.combo.t, 2.2, accent, {segments:10, gap:2});
    g.restore();
  }

  function drawBossBar(){
    if(!(G.boss && G.boss.state!=='enter')) return;
    const bw=400, bh=28;
    const bx=(VW-bw)/2, by=12;
    const hp = G.bossHpShown || G.boss.hp;
    const crit = hp < G.boss.maxHp*0.35;
    const pulse = crit ? 0.4+Math.abs(Math.sin(G.time*7))*0.5 : 0;
    hudPanel(bx,by,bw,bh, crit?C.danger:'#ff6a52', {cut:6, rail:true, railW:3, pulse:pulse*0.5});
    text(tr(G.boss.nameKey||'boss.name'), bx+14, by+18, 10, '#ffb3a0');
    const barX=bx+150, barY=by+10, barW=bw-210, barH=9;
    fill(barX-1, barY-1, barW+2, barH+2, 'rgba(5,8,14,0.72)');
    segmentedBar(barX, barY, barW, barH, G.bossHpGhost||hp, G.boss.maxHp, 'rgba(255,180,140,0.35)', {
      segments:20, gap:2, empty:'rgba(80,90,105,0.18)'
    });
    segmentedBar(barX, barY, barW, barH, hp, G.boss.maxHp, crit?C.danger:'#f05a3f', {
      segments:20, gap:2, warnAt:0.35, back:'rgba(0,0,0,0)', empty:'rgba(0,0,0,0)'
    });
    const pct = Math.max(0, Math.round((hp/G.boss.maxHp)*100));
    text(pct+'%', bx+bw-12, by+18, 10, crit?C.danger:C.white, 'right');
  }

  function drawMissionTag(){
    if(G.mode!=='arcade') return;
    if(G.boss) return;
    if(G.survChatMsg) return;
    if(G.showTutorial) return;
    text('MIS 01  //  DESERT STORM', VW/2, 24, 9, C.goldDim, 'center');
  }

  function drawChat(){
    if(!G.survChatMsg) return;
    if(G.bossCardT>0) return;
    const isE = G.survChatSide==='enemy';
    const ac = isE?C.danger:C.cyan;
    const age = 10-G.survChatT;
    const fi = Math.min(1, age*3);
    const fo = G.survChatT<1.5?G.survChatT/1.5:1;
    const a = Math.max(0, Math.min(1, fi*fo));
    g.save();
    g.globalAlpha = a;
    const bx=12, by=12, bw=336, bh=54;
    hudPanel(bx,by,bw,bh,ac,{cut:6, rail:true, railW:4});
    const px=bx+12, py=by+8, pw=38, ph=38;
    fill(px,py,pw,ph, isE?'rgba(80,20,20,0.95)':'rgba(16,28,56,0.95)');
    g.save();
    g.globalCompositeOperation='lighter';
    g.globalAlpha = a*0.22;
    fill(px,py,2,ph,'#00eaff');
    fill(px+pw-3,py,2,ph,'#ff3158');
    g.restore();
    g.save();
    g.globalAlpha = a*0.22;
    g.fillStyle='#07121c';
    for(let sy=py+2;sy<py+ph;sy+=3) g.fillRect(px,sy,pw,1);
    g.restore();
    fill(px+10, py+10, 6, 6, isE?'#ff8a7a':'#9ee8ff');
    fill(px+22, py+10, 6, 6, isE?'#ff8a7a':'#9ee8ff');
    fill(px+12, py+24, 16, 3, isE?'#c45a50':'#6aa0c8');
    const nk = isE?'dialogue.enemyName':'dialogue.heroName';
    text(tr(nk), bx+60, by+18, 8, '#fff0a8');
    text(G.survChatMsg, bx+60, by+36, 10, C.white);
    g.restore();
  }

  function drawBossCard(){
    if(!(G.bossCardT>0 && G.boss)) return;
    const a = Math.min(1,(3.2-G.bossCardT)*3);
    const l = Math.min(1, G.bossCardT*2);
    const alpha = a*l;
    g.save();
    g.globalAlpha = alpha*0.82;
    fill(0,0,VW,18,'#000');
    fill(0,VH-18,VW,18,'#000');
    g.restore();

    g.save();
    g.globalAlpha = alpha;
    const bw=420, bh=78;
    const bx=(VW-bw)/2, by=52;
    hudPanel(bx,by,bw,bh,C.danger,{cut:7, rail:true, rivets:true});
    const stripeH=10;
    for(let i=0;i<bw;i+=16){
      fill(bx+i, by+6, 10, stripeH, i%32===0?'#ffd24a':'#1a1208');
    }
    text(tr('boss.warning'), VW/2, by+28, 11, '#ff8a72', 'center');
    text(tr(G.boss.nameKey||'boss.name'), VW/2, by+50, 22, C.white, 'center');
    const qi = Math.min(3, Math.floor((3.2-G.bossCardT)/0.8)+1);
    text(tr('boss.taunt'+qi), VW/2, by+68, 10, '#ffe4bd', 'center');
    g.restore();
  }

  function drawSurvivalChrome(){
    if(G.mode!=='survival') return;

    if(G.survEdgeGlow>0){
      g.save();
      g.globalAlpha = G.survEdgeGlow;
      const edgeW=20;
      const grad=g.createLinearGradient(0,0,edgeW,0);
      grad.addColorStop(0,'rgba(255,68,0,0.85)'); grad.addColorStop(1,'transparent');
      g.fillStyle=grad; g.fillRect(0,0,edgeW,VH);
      const grad2=g.createLinearGradient(VW,0,VW-edgeW,0);
      grad2.addColorStop(0,'rgba(255,68,0,0.85)'); grad2.addColorStop(1,'transparent');
      g.fillStyle=grad2; g.fillRect(VW-edgeW,0,edgeW,VH);
      g.restore();
    }

    if(G.survWaveClearT>0){
      const t=1-G.survWaveClearT;
      g.save(); g.globalAlpha=(1-t)*0.55;
      g.strokeStyle='#ffcc33'; g.lineWidth=3*(1-t);
      g.beginPath(); g.arc(VW/2,VH/2,t*520,0,Math.PI*2); g.stroke();
      g.globalAlpha=(1-t)*0.22; g.fillStyle='#ff8800'; g.fill();
      g.restore();
    }

    if(G.survStreak>=3){
      const a=Math.min(1,G.survStreakT/1.5);
      g.save(); g.globalAlpha=a;
      const sc=G.survStreak>=20?'#0ff':G.survStreak>=16?'#f0f':G.survStreak>=12?'#f44':G.survStreak>=8?'#f80':'#ff0';
      const sl=G.survStreak>=20?'LEGENDARY':G.survStreak>=16?'GODLIKE':G.survStreak>=12?'RAMPAGE':G.survStreak>=8?'UNSTOPPABLE':'KILL STREAK';
      text(sl+' x'+G.survStreak, VW/2, (G.boss&&G.boss.state!=='enter')?58:28, 14, sc, 'center');
      g.restore();
    }

    const topY = (G.boss&&G.boss.state!=='enter') ? 72 : (G.survStreak>=3?46:22);
    if(G.wave>0 && G.waveBanner<=0){
      text(tr('hud.wave',{number:G.wave}), VW/2, topY, 14, '#ffae42', 'center');
    }

    if(G.waveBanner>0){
      const a=G.waveBanner>0.4?1:G.waveBanner/0.4;
      const sc=G.waveBanner>1.8?1+(G.waveBanner-1.8)*4:1;
      g.save(); g.globalAlpha=a;
      text(tr('hud.wave',{number:G.wave}), VW/2, VH/2-70, Math.round(46*Math.min(sc,1.3)), G.isBossWave?C.danger:'#ffae42', 'center');
      if(G.isBossWave) text(tr('hud.bossWave'), VW/2, VH/2-32, Math.round(24*Math.min(sc,1.2)), '#ff2222', 'center');
      g.restore();
    } else if(G.waveBreakT>0 && G.wave>0){
      text(tr('hud.getReady'), VW/2, VH/2-60, 24, C.white, 'center');
    }
  }

  function drawHurtFlash(){
    if(G.hurtFlash<=0) return;
    g.save();
    g.globalAlpha = Math.min(0.48, G.hurtFlash*0.85);
    const vg=g.createRadialGradient(VW/2,VH/2,VH*0.28,VW/2,VH/2,VH*0.78);
    vg.addColorStop(0,'rgba(180,20,10,0)');
    vg.addColorStop(1,'rgba(180,20,10,1)');
    g.fillStyle=vg; g.fillRect(0,0,VW,VH);
    g.globalAlpha = Math.min(0.55, G.hurtFlash*0.7);
    g.strokeStyle = C.danger;
    g.lineWidth = 4;
    g.strokeRect(2,2,VW-4,VH-4);
    g.restore();
  }

  function drawHUD(){
    drawHurtFlash();
    drawSurvivalChrome();
    drawBossBar();
    drawBossCard();
    drawChat();
    drawWallet();
    drawGodBadge();
    drawCompanion();
    drawPlayerCard();
    drawWeaponCard();
    drawCombo();
    drawPickupToast();
  }

  function drawMiniTutorial(){
    if(!G.showTutorial) return;
    const t = G.tutorial;
    if(!t) return;
    const m = t.mini;
    const cx = VW/2, cy = VH/2;
    const stepLabels = [
      { label: '→ MOVE RIGHT', key1: '→', key2: 'D' },
      { label: '← MOVE LEFT', key1: '←', key2: 'A' },
      { label: '⬆  JUMP', key1: 'SPACE', key2: '' },
      { label: 'DOUBLE JUMP', key1: 'SPACE', key2: '', sub: 'AGAIN MID-AIR' },
      { label: 'FIRE', key1: 'J', key2: 'Z' },
      { label: 'DIAGONAL FIRE', key1: '↑', key2: 'J', combo: true, sub: 'HOLD UP + DIRECTION' },
      { label: 'GRENADE', key1: 'L', key2: 'X' },
      { label: 'SLIDE / DASH', key1: 'H', key2: '', sub: 'INVINCIBLE DURING SLIDE' },
      { label: 'CYCLE WEAPON', key1: 'I', key2: '', sub: 'SWITCHES COLLECTED WEAPONS' }
    ];

    if(t.coinMsgT > 0 && m.finished){
      g.save();
      hudPanel(cx-190, cy-54, 380, 108, C.gold, {cut:8, rail:true, rivets:true});
      text('COINS = EXTRA LIFE', cx, cy-12, 16, C.goldHi, 'center');
      text('Collect 10 coins per life', cx, cy+20, 11, C.white, 'center');
      g.restore();
      return;
    }

    g.save();

    if(m.splashT > 0){
      const p = 1 - m.splashT / 0.55;
      const alpha = Math.max(0, 1 - p);
      const r = 16 + p * 78;
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = alpha * 0.85;
      g.strokeStyle = '#ffd74a'; g.lineWidth = 3;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI*2); g.stroke();
      g.globalAlpha = alpha * 0.55;
      g.strokeStyle = '#7df9ff'; g.lineWidth = 2;
      g.beginPath(); g.arc(cx, cy, r*0.66, 0, Math.PI*2); g.stroke();
      g.globalAlpha = alpha * 0.9;
      g.strokeStyle = '#ffe45f'; g.lineWidth = 2;
      g.beginPath();
      for(let i = 0; i < 8; i++){
        const a = (i/8)*Math.PI*2 + p*0.8;
        const r1 = r*0.5, r2 = r*(0.78+p*0.3);
        g.moveTo(cx+Math.cos(a)*r1, cy+Math.sin(a)*r1);
        g.lineTo(cx+Math.cos(a)*r2, cy+Math.sin(a)*r2);
      }
      g.stroke();
      g.globalAlpha = alpha * 0.9;
      g.fillStyle = '#fff8cc';
      g.beginPath(); g.arc(cx, cy, 6+p*14, 0, Math.PI*2); g.fill();
      g.restore();
    }

    if(m.step < stepLabels.length){
      const s = stepLabels[m.step];
      hudPanel(cx-230, cy-92, 460, 168, C.gold, {cut:8, rail:true, rivets:true});
      text('TRAINING  '+String(m.step+1).padStart(2,'0')+' / 09', cx, cy-70, 9, C.goldDim, 'center');
      text(s.label, cx, cy-42, 20, C.goldHi, 'center');
      if(s.sub) text(s.sub, cx, cy-20, 11, '#aef4ff', 'center');

      const btnY = cy-2;
      const drawKey = function(key, xOff, isSpace){
        const img = isSpace ? keyKeyboardSpaceImg : keyKeyboardImg;
        const baseW = img.naturalWidth || (isSpace ? 64 : 32);
        const imgH = img.naturalHeight || 32;
        g.font = 'bold '+Math.round(14)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
        g.textAlign = 'center';
        const textW = g.measureText(key).width;
        const imgW = Math.max(baseW, textW+20);
        g.fillStyle = 'rgba(0,0,0,0.35)';
        g.fillRect(xOff-imgW/2+cx, btnY, imgW, imgH);
        if(img.naturalWidth > 0){
          g.drawImage(img, xOff-baseW/2+cx, btnY, baseW, imgH);
        } else {
          g.fillStyle = Math.sin(G.time*8)>0 ? '#ffe45f' : '#ddaa22';
          g.fillRect(xOff-imgW/2+cx, btnY, imgW, imgH);
        }
        g.fillStyle = '#1a1408';
        g.fillText(key, xOff+cx, btnY+22);
      };
      if(s.combo){
        drawKey(s.key1, -44, s.key1==='SPACE');
        text('+', cx, btnY+18, 12, C.white, 'center');
        drawKey(s.key2, 44, false);
      } else if(s.key2){
        drawKey(s.key1, -40, s.key1==='SPACE');
        text('OR', cx, btnY+18, 10, C.white, 'center');
        drawKey(s.key2, 40, false);
      } else {
        drawKey(s.key1, 0, s.key1==='SPACE');
      }

      const dotY = cy+50;
      for(let i = 0; i < stepLabels.length; i++){
        const dx = cx-64+i*16;
        const on = i < m.step, cur = i===m.step;
        fill(dx, dotY, 8, 8, on?C.mint:cur?C.gold:'#3a414c');
        if(cur) fill(dx+2, dotY+2, 4, 4, C.goldHi);
      }
    } else {
      hudPanel(cx-220, cy-50, 440, 100, C.gold, {cut:8, rail:true, rivets:true});
      text('★  NOW EXPLORE!  ★', cx, cy-8, 18, C.goldHi, 'center');
      text('→  MOVE FORWARD  →', cx, cy+24, 13, C.white, 'center');
    }
    g.restore();
  }

  function drawTankDismountPrompt(){
    if(!G.showTankDismount) return;
    const w=320, h=36;
    const cx = VW/2, x=cx-w/2, y=VH-12-76-12-h;
    g.save();
    hudPanel(x,y,w,h,C.cyan,{cut:6, rail:true, railW:3});
    text('GET OUT', x+16, y+23, 10, '#aef4ff');
    const chip = function(key, cx0, cw){
      fill(cx0, y+8, cw, 20, '#ffe45f');
      fill(cx0, y+8, cw, 2, '#fff4b0');
      g.font = 'bold '+Math.round(9)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
      g.textAlign = 'center';
      g.fillStyle = '#1a1408';
      g.fillText(key, cx0+cw/2, y+23);
    };
    chip('↓', x+118, 24);
    text('+', x+156, y+23, 10, C.white, 'center');
    chip('JUMP', x+168, 52);
    g.restore();
  }

  function drawHelpScreen(){
    if(!G.showHelp) return;
    fill(0,0,VW,VH,'rgba(4,7,12,0.88)');
    const vg=g.createRadialGradient(VW/2,VH/2,80,VW/2,VH/2,420);
    vg.addColorStop(0,'rgba(232,184,74,0.05)');
    vg.addColorStop(1,'rgba(0,0,0,0.25)');
    g.fillStyle=vg; g.fillRect(0,0,VW,VH);

    hudPanel(80, 22, VW-160, 46, C.gold, {cut:7, rail:true, rivets:true});
    text('FIELD MANUAL', VW/2, 52, 22, C.goldHi, 'center');

    const rows = [
      ['01', 'MOVE', '#dce8ee'],
      ['02', 'COMBAT', '#ffffff'],
      ['03', 'VEHICLE', '#9aff8a'],
      ['04', 'SYSTEM', '#aeb8c2'],
      ['05', 'SPIDER-TANK', '#ffb347']
    ];
    for(let i = 0; i < rows.length; i++){
      const y = 88+i*72;
      hudPanel(110, y, 740, 62, rows[i][2], {cut:6, rail:true, railW:3, brackets:true, fill:'rgba(8,12,18,0.72)'});
      text(rows[i][0], 132, y+36, 12, C.gold);
      drawHelpDiagram(i, 186, y+8);
      text(rows[i][1], 300, y+36, 12, rows[i][2]);
    }
    text('Tip: Rebind controls in Settings (ESC)', VW/2, 470, 11, C.gold, 'center');
    text('Press ESC or click to close', VW/2, 510, 13, C.white, 'center');
  }

  function drawHelpKey(label, x, y, w){
    const width = w || 28;
    fill(x, y, width, 22, '#202936');
    fill(x, y, width, 2, '#526070');
    g.strokeStyle = '#93a3b5';
    g.strokeRect(x+0.5, y+0.5, width-1, 21);
    text(label, x+width/2, y+15, 9, C.white, 'center');
  }

  function drawHelpDiagram(index, x, y){
    if(index===0){
      drawHelpKey('W', x+30, y, 26); drawHelpKey('A', x, y+24, 26);
      drawHelpKey('S', x+30, y+24, 26); drawHelpKey('D', x+60, y+24, 26);
    } else if(index===1){
      drawHelpKey('J', x, y+16, 28); drawWeaponIcon(x+38, y+20, '#ffe76a', 'mg');
      fill(x+66, y+24, 18, 2, '#ffb347');
    } else if(index===2){
      fill(x+4, y+22, 72, 22, '#657447');
      fill(x+18, y+13, 39, 14, '#9aaa62');
      fill(x+14, y+40, 14, 8, '#28312b'); fill(x+54, y+40, 14, 8, '#28312b');
      fill(x+49, y+16, 36, 4, '#d8e2ea');
    } else if(index===4){
      drawHelpKey('J', x, y+16, 28);
      fill(x+34, y+18, 12, 2, '#ffb347');
      g.fillStyle = '#ffb347';
      g.beginPath(); g.moveTo(x+40, y+12); g.lineTo(x+34, y+18); g.lineTo(x+46, y+18); g.closePath(); g.fill();
      fill(x+48, y+8, 22, 2, '#ffb347');
      fill(x+48, y+28, 22, 2, '#ffb347');
      g.beginPath(); g.moveTo(x+52, y+6); g.lineTo(x+48, y+10); g.lineTo(x+56, y+10); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+66, y+8); g.lineTo(x+70, y+4); g.lineTo(x+70, y+12); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+52, y+26); g.lineTo(x+48, y+30); g.lineTo(x+56, y+30); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+66, y+28); g.lineTo(x+70, y+24); g.lineTo(x+70, y+32); g.closePath(); g.fill();
      drawHelpKey('L', x+80, y+16, 28);
    } else {
      drawHelpKey('ESC', x, y+16, 42); drawHelpKey('M', x+48, y+16, 28);
    }
  }

  function drawBackground(time){
    const sky=g.createLinearGradient(0,0,0,VH);
    sky.addColorStop(0,'#1a2a46');
    sky.addColorStop(0.42,'#6a3a38');
    sky.addColorStop(0.62,'#d07838');
    sky.addColorStop(0.78,'#c46a2c');
    sky.addColorStop(1,'#2a1810');
    g.fillStyle=sky; g.fillRect(0,0,VW,VH);

    g.save();
    g.globalAlpha=0.9;
    const sunX=720, sunY=168;
    g.fillStyle='#ffd27a';
    g.beginPath(); g.arc(sunX,sunY,46,0,Math.PI*2); g.fill();
    g.globalAlpha=0.18; g.beginPath(); g.arc(sunX,sunY,78,0,Math.PI*2); g.fill();
    g.restore();

    g.fillStyle='#2a2238';
    mesa(40, 290, 180, 70);
    mesa(210, 305, 140, 58);
    mesa(620, 298, 210, 80);
    mesa(800, 310, 160, 64);

    g.fillStyle='#5a3420';
    dune(0, 360, VW, 40, 18, time*8);
    g.fillStyle='#4a2818';
    dune(0, 400, VW, 50, 26, -time*5);
    g.fillStyle='#32180e';
    g.fillRect(0, 448, VW, VH-448);

    g.fillStyle='#1a100a';
    rock(90, 470, 28); rock(310, 488, 18); rock(860, 476, 24);

    g.save();
    g.globalAlpha=0.16; g.fillStyle='#ffd7a0';
    for(let i=0;i<22;i++){
      const bx=(i*83+time*18*(0.25+i*0.03))%VW;
      const by=300+((i*37+time*10)%180);
      g.fillRect(bx, by, 2+(i%2), 2);
    }
    g.restore();

    const vig=g.createRadialGradient(VW/2,VH/2,160,VW/2,VH/2,520);
    vig.addColorStop(0,'rgba(0,0,0,0)');
    vig.addColorStop(1,'rgba(0,0,0,0.38)');
    g.fillStyle=vig; g.fillRect(0,0,VW,VH);
  }

  function mesa(x,y,w,h){
    g.beginPath();
    g.moveTo(x,y+h);
    g.lineTo(x+18,y+16);
    g.lineTo(x+40,y);
    g.lineTo(x+w-36,y+6);
    g.lineTo(x+w,y+h);
    g.closePath();
    g.fill();
  }

  function dune(x,y,w,h,amp,phase){
    g.beginPath();
    g.moveTo(x,y+h+80);
    g.lineTo(x,y);
    for(let i=0;i<=w;i+=20){
      g.lineTo(x+i, y+Math.sin((i+phase)*0.02)*amp);
    }
    g.lineTo(x+w,y+h+80);
    g.closePath();
    g.fill();
  }

  function rock(x,y,s){
    g.fillRect(x,y,s,s*0.55);
    g.fillRect(x+4,y-6,s*0.6,10);
  }

  function loop(){
    G.time += 1/60;
    if(G.hurtFlash>0) G.hurtFlash=Math.max(0,G.hurtFlash-1/60*3);
    if(G.bossCardT>0) G.bossCardT=Math.max(0,G.bossCardT-1/60);
    if(G.survChatT>0){G.survChatT-=1/60;if(G.survChatT<=0)G.survChatMsg=null;}
    if(G.tutorial && G.tutorial.mini.splashT > 0) G.tutorial.mini.splashT = Math.max(0, G.tutorial.mini.splashT - 1/60);
    if(G.combo.t>0){ G.combo.t=Math.max(0,G.combo.t-1/60); if(G.combo.t<=0) G.combo.n=0; }
    if(G.comboPunch>0) G.comboPunch=Math.max(0,G.comboPunch-1/60*4);
    if(G.waveBanner>0) G.waveBanner=Math.max(0,G.waveBanner-1/60);
    if(G.waveBreakT>0) G.waveBreakT=Math.max(0,G.waveBreakT-1/60);
    if(G.survWaveClearT>0) G.survWaveClearT=Math.max(0,G.survWaveClearT-1/60);
    if(G.survStreakT>0) G.survStreakT=Math.max(0,G.survStreakT-1/60);
    if(G.survScorePulse>0) G.survScorePulse=Math.max(0,G.survScorePulse-1/60);
    if(G.survEdgeGlow>0) G.survEdgeGlow=Math.max(0,G.survEdgeGlow-1/60*0.15);
    if(G.companionActive) G.companionT=Math.max(0,G.companionT-1/60);
    if(G.boss){
      G.bossHpShown += (G.boss.hp - G.bossHpShown)*0.16;
      if(G.bossHpGhost < G.bossHpShown) G.bossHpGhost = G.bossHpShown;
      else G.bossHpGhost += (G.bossHpShown - G.bossHpGhost)*0.045;
    }

    g.imageSmoothingEnabled = false;
    g.clearRect(0,0,VW,VH);
    drawBackground(G.time);
    if(!G.showHelp){
      drawHUD();
      drawMiniTutorial();
      drawTankDismountPrompt();
    } else {
      drawHelpScreen();
    }
    requestAnimationFrame(loop);
  }

  function btn(id,fn){document.getElementById(id).onclick=fn;}
  btn('btnReset',()=>{G=makeG();window.G=G;weaponIdx=0;const s=document.getElementById('selMode'); if(s) s.value='arcade';});
  btn('btnHurt',()=>{
    G.hurtFlash=1.5;
    if(G.boss) G.boss.hp=Math.max(0,G.boss.hp-80);
  });
  btn('btnKill',()=>{G.lives=Math.max(0,G.lives-1);if(G.lives===0)G.hurtFlash=2;});
  btn('btnLastLife',()=>{G.lives=0;G.hurtFlash=1;});
  btn('btnGodMode',()=>{G.godMode=!G.godMode;});
  btn('btnBoss',()=>{
    if(G.boss){G.boss=null;G.bossTriggered=false;G.bossHpShown=0;}
    else{G.boss={state:'fight',hp:800,maxHp:1000,nameKey:'boss.name'};G.bossTriggered=true;G.bossCardT=3.2;G.bossHpShown=1000;}
  });
  btn('btnCompanion',()=>{G.companionActive=!G.companionActive; if(G.companionActive) G.companionT=38;});
  btn('btnChat',()=>{
    if(G.survChatMsg){G.survChatMsg=null;return;}
    G.survChatMsg='You cannot defeat me, hero!';G.survChatT=10;G.survChatSide='enemy';
  });
  btn('btnCombo',()=>{G.combo={t:2.2,n:G.combo.n>=6?1:G.combo.n+2}; G.comboPunch=1;});
  btn('btnSurvival',()=>{
    G.mode='survival';G.wave=5;G.waveBanner=2.5;G.waveBreakT=0;
    G.survEdgeGlow=0.6;G.survStreak=12;G.survStreakT=3;G.survScorePulse=1;
    const s=document.getElementById('selMode'); if(s) s.value='survival';
  });
  btn('btnArcade',()=>{
    G.mode='arcade';G.wave=0;G.waveBanner=0;G.survEdgeGlow=0;
    G.survStreak=0;G.survChatMsg=null;
    const s=document.getElementById('selMode'); if(s) s.value='arcade';
  });
  btn('btnPickup',()=>{
    if(G.pickups.length>0){G.pickups=[];return;}
    const types=['mg','spread','rocket','flame','grenades','homing'];
    G.pickups=[{x:G.player.x+80,y:G.player.y,type:types[Math.floor(Math.random()*types.length)],dead:false}];
  });
  btn('btnWeapon',()=>{
    weaponIdx=(weaponIdx+1)%weaponList.length;
    G.player.weapon=weaponList[weaponIdx];
    G.player.ammo=WEAPONS[G.player.weapon].ammo;
  });
  btn('btnTutorial',()=>{
    G.showTutorial=!G.showTutorial;
    if(G.showTutorial && G.tutorial.mini.step >= 9){
      G.tutorial.mini = { step:0, finished:false, splashT:0 };
    }
    G.showHelp=false; G.showTankDismount=false;
  });
  btn('btnTutorialStep',()=>{
    if(!G.showTutorial) return;
    const m = G.tutorial.mini;
    m.splashT = 0.55;
    if(m.step < 9){
      m.step++;
      if(m.step >= 9){ m.finished = true; G.tutorial.coinMsgT = 5; }
    }
  });
  btn('btnTankDismount',()=>{
    G.showTankDismount=!G.showTankDismount;
    G.showTutorial=false; G.showHelp=false;
    G.player.inSlug = G.showTankDismount ? {hp:70, maxHp:100} : null;
  });
  btn('btnHelp',()=>{
    G.showHelp=!G.showHelp;
    G.showTutorial=false; G.showTankDismount=false;
  });

  const selMode = document.getElementById('selMode');
  if(selMode){
    selMode.onchange = function(){
      G.mode = selMode.value;
      if(G.mode==='survival'){
        G.wave = G.wave||5;
      } else {
        G.waveBanner=0;
      }
      if(G.mode==='tutorial'){
        G.showTutorial=true;
      }
    };
  }

  loop();
})();
