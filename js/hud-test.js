(function(){
  'use strict';

  const canvas = document.getElementById('c');
  const g = canvas.getContext('2d');
  const VW = 960, VH = 540;
  g.imageSmoothingEnabled = false;

  const BAR_H = 80;
  const BAR_Y = VH - BAR_H;

  const keyKeyboardImg = new Image();
  keyKeyboardImg.src = 'assets/ui/key_keyboard01.png';
  const keyKeyboardSpaceImg = new Image();
  keyKeyboardSpaceImg.src = 'assets/ui/key_keyboard01_space.png';

  const C = {
    leather:    '#1c1610',
    leather2:   '#2a2118',
    khaki:      '#6a5a3a',
    canvas:     '#3a2e20',
    brass:      '#c4a056',
    brassHi:    '#ead08a',
    brassDim:   '#7a5a28',
    gold:       '#e8b84a',
    goldHi:     '#ffe08a',
    cream:      '#f3eee3',
    mute:       '#9a8e78',
    hp:         '#ff4458',
    hpHi:       '#ff9aa4',
    mint:       '#9aff8a',
    cyan:       '#5ce6ff',
    violet:     '#c26cff',
    danger:     '#ff2f3a',
    warn:       '#ff8a3a',
    skin:       '#e0a070',
    skin2:      '#c47a48',
    pale:       '#d8c4a4'
  };

  const WEAPON_META = {
    pistol:   {accent:'#d8e1e8', type:'pistol'},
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

  function well(x,y,w,h, inset){
    fill(x,y,w,h, inset||'#0c0a08');
    fill(x,y,w,2,'#080604');
    fill(x,y+h-2,w,2,'rgba(255,220,140,0.10)');
    fill(x,y,2,h,'#080604');
    fill(x+w-2,y,2,h,'rgba(255,220,140,0.08)');
  }

  function strap(x,y,h){
    fill(x,y,6,h,'#4a3824');
    fill(x+1,y,1,h,'rgba(255,220,140,0.18)');
    fill(x+5,y,1,h,'#1a120a');
    fill(x+1, y+10, 4, 4, C.brass);
    fill(x+2, y+11, 2, 2, C.brassHi);
    fill(x+1, y+h-16, 4, 4, C.brass);
  }

  function stitch(x,y,w){
    for(let i=0;i<w;i+=8) fill(x+i,y,4,1,'rgba(200,160,80,0.22)');
  }

  const FAKE_TR = {
    'hud.coinsTotal': 'TOTAL',
    'hud.wave': 'WAVE {number}',
    'hud.bossWave': 'BOSS WAVE',
    'hud.getReady': 'GET READY',
    'hud.chain': '{count}x CHAIN',
    'hud.god': 'GOD',
    'boss.warning': 'WANTED',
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
    'hud.lastLife': 'DANGER',
    'hud.score': 'SCORE',
    'hud.ammo': 'AMMO',
    'hud.nearby': 'GET',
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
    if(p.inSlug) return C.mint;
    const meta = WEAPON_META[p.weapon] || WEAPON_META.pistol;
    let accent = meta.accent;
    const activeWeapon = !p.inSlug && WEAPONS[p.weapon];
    if(activeWeapon && p.weapon!=='pistol' && p.ammo <= activeWeapon.ammo * 0.2 && Math.floor(G.time*7)%2===0)
      accent = C.danger;
    return accent;
  }

  function drawPixelHeart(x,y,filled,pulse){
    g.save();
    g.translate(ir(x), ir(y));
    const body = filled ? ((pulse && pulse>0.5) ? '#ff2a2a' : C.hp) : 'rgba(70,60,50,0.45)';
    g.fillStyle = filled ? '#3a0810' : 'rgba(20,16,12,0.55)';
    g.fillRect(1,0,6,2); g.fillRect(9,0,6,2);
    g.fillRect(0,2,16,7); g.fillRect(1,9,14,3); g.fillRect(3,12,10,2); g.fillRect(5,14,6,2);
    g.fillStyle = body;
    g.fillRect(2,1,4,2); g.fillRect(10,1,4,2);
    g.fillRect(1,3,14,6); g.fillRect(2,9,12,3); g.fillRect(4,12,8,2); g.fillRect(6,14,4,1);
    if(filled){ g.fillStyle = C.hpHi; g.fillRect(3,3,3,3); }
    g.restore();
  }

  function drawCoinIcon(x,y,s){
    s = s||1;
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle='#8a5a12';
    g.fillRect(1*s,0,12*s,16*s); g.fillRect(0,2*s,14*s,12*s);
    g.fillStyle=C.gold;
    g.fillRect(2*s,1*s,10*s,14*s); g.fillRect(1*s,3*s,12*s,10*s);
    g.fillStyle=C.goldHi;
    g.fillRect(4*s,3*s,6*s,10*s);
    g.fillStyle='#8a5a12';
    g.fillRect(6*s,5*s,2*s,6*s);
    g.restore();
  }

  function drawGrenadeIcon(x,y,color,empty){
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle = empty ? '#3a3428' : '#d6dde3';
    g.fillRect(5,0,5,3); g.fillRect(8,2,4,2);
    g.fillStyle = empty ? '#2a241c' : (color||'#4a8a3a');
    g.fillRect(2,4,11,10); g.fillRect(4,3,7,13);
    if(!empty){ g.fillStyle='rgba(255,255,255,0.28)'; g.fillRect(5,6,2,6); }
    g.restore();
  }

  function drawInfinity(x,y,color){
    g.save();
    g.translate(ir(x), ir(y));
    g.fillStyle = color||C.cream;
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

  function drawWeaponIcon(x,y,color,type,scale){
    scale = scale||1;
    g.save();
    g.translate(ir(x), ir(y));
    if(scale!==1) g.scale(scale, scale);
    g.fillStyle = '#d8e1e8';
    if(type==='rocket'){
      g.fillRect(0,6,22,6); g.fillStyle=color; g.fillRect(18,3,9,12);
      g.fillStyle='#59636d'; g.fillRect(5,12,6,5);
      g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(3,7,8,2);
    } else if(type==='spread'){
      g.fillRect(0,6,16,6); g.fillStyle=color;
      g.fillRect(14,1,10,3); g.fillRect(14,6,12,3); g.fillRect(14,11,10,3);
      g.fillStyle='#59636d'; g.fillRect(5,12,6,5);
    } else if(type==='flame'){
      g.fillRect(0,6,18,6); g.fillStyle='#59636d'; g.fillRect(5,12,6,5);
      g.fillStyle=color; g.fillRect(18,3,7,11); g.fillRect(24,6,5,5); g.fillRect(28,7,4,3);
    } else if(type==='mg'){
      g.fillRect(0,5,24,6); g.fillStyle=color; g.fillRect(18,2,11,4);
      g.fillStyle='#59636d'; g.fillRect(6,11,6,6); g.fillRect(14,11,4,4);
      g.fillStyle='#9aa3ab'; g.fillRect(2,3,12,3);
    } else if(type==='grenades'){
      g.fillRect(8,0,7,4); g.fillRect(13,3,6,2);
      g.fillStyle=color; g.fillRect(4,5,15,13); g.fillRect(6,3,11,17);
      g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(7,7,3,8);
    } else if(type==='homing'){
      g.fillRect(0,6,22,6); g.fillStyle=color; g.fillRect(18,3,9,12); g.fillRect(22,0,6,5);
      g.fillStyle='#59636d'; g.fillRect(5,12,6,5);
    } else {
      g.fillRect(2,6,18,6); g.fillStyle=color; g.fillRect(18,4,9,4);
      g.fillStyle='#59636d'; g.fillRect(8,12,6,6);
      g.fillStyle='rgba(255,255,255,0.3)'; g.fillRect(5,7,8,2);
    }
    g.restore();
  }

  function drawShell(x,y,on,kind){
    g.save();
    g.translate(ir(x), ir(y));
    if(!on){
      g.fillStyle = 'rgba(60,50,40,0.45)';
      g.fillRect(1,2,4,10);
      g.restore();
      return;
    }
    if(kind==='rocket' || kind==='homing'){
      g.fillStyle = kind==='homing' ? C.violet : '#ff6845';
      g.fillRect(0,1,6,11); g.fillRect(1,0,4,2); g.fillRect(2,12,2,2);
    } else if(kind==='flame'){
      g.fillStyle = '#ff9a38'; g.fillRect(1,4,4,8);
      g.fillStyle = '#ffe08a'; g.fillRect(2,1,2,5);
    } else if(kind==='spread'){
      g.fillStyle = '#68efff'; g.fillRect(2,0,2,12); g.fillRect(0,3,6,2);
    } else {
      g.fillStyle = '#e8c86a'; g.fillRect(1,3,4,9);
      g.fillStyle = '#d8e1e8'; g.fillRect(1,0,4,4);
    }
    g.restore();
  }

  function portraitState(){
    if(G.player.inSlug) return 'tank';
    if(G.godMode) return 'god';
    if(G.lives===0) return 'last';
    if(G.hurtFlash>0.15) return 'hurt';
    return 'ok';
  }

  function drawPortrait(x,y){
    const st = portraitState();
    const shake = G.hurtFlash>0 ? Math.round(Math.sin(G.time*42)*2) : 0;
    const px = ir(x+shake), py = ir(y);
    well(px, py, 60, 62, st==='last'?'#1a0808':st==='god'?'#1a1810':'#0e0c0a');

    const skin = st==='last' ? C.pale : st==='hurt' ? '#d07050' : C.skin;
    const skinS = st==='last' ? '#b8a080' : C.skin2;

    // neck / shirt
    fill(px+22, py+50, 16, 10, '#3a4a30');
    fill(px+20, py+52, 20, 4, '#2a3824');

    // head
    fill(px+16, py+18, 28, 28, skin);
    fill(px+18, py+16, 24, 4, skin);
    fill(px+18, py+44, 24, 6, skin);
    fill(px+14, py+22, 4, 18, skinS);
    fill(px+40, py+26, 6, 14, skin);

    // hair / cap
    if(st==='tank'){
      fill(px+14, py+10, 32, 16, '#3a4034');
      fill(px+12, py+16, 36, 10, '#2a3028');
      fill(px+18, py+20, 24, 8, '#0a1014');
      fill(px+20, py+22, 20, 4, st==='god'?'#ffe08a':'#3a6070');
    } else {
      fill(px+16, py+10, 28, 10, '#2a1a10');
      fill(px+14, py+14, 32, 8, '#3a2418');
      fill(px+18, py+8, 20, 6, '#4a3020');
      // bandana
      fill(px+14, py+20, 32, 5, st==='god'?'#c4a056':'#6a2a22');
      fill(px+44, py+22, 8, 4, st==='god'?'#e8c86a':'#8a3a2a');
    }

    // eyes
    if(st==='hurt'){
      fill(px+20, py+28, 8, 2, '#2a1810');
      fill(px+32, py+28, 8, 2, '#2a1810');
    } else if(st==='last'){
      fill(px+20, py+27, 7, 4, '#2a1810');
      fill(px+22, py+28, 3, 2, '#d44');
      fill(px+32, py+28, 8, 2, '#2a1810');
    } else if(st==='god'){
      fill(px+18, py+26, 10, 6, '#1a1408');
      fill(px+32, py+26, 10, 6, '#1a1408');
      fill(px+20, py+27, 6, 4, '#ffe08a');
      fill(px+34, py+27, 6, 4, '#ffe08a');
    } else {
      fill(px+20, py+26, 7, 6, '#1a120c');
      fill(px+33, py+26, 7, 6, '#1a120c');
      fill(px+22, py+28, 3, 2, '#f4e8d0');
      fill(px+35, py+28, 3, 2, '#f4e8d0');
    }

    // mouth
    if(st==='hurt'){
      fill(px+24, py+38, 12, 5, '#6a2030');
      fill(px+26, py+40, 8, 2, '#f4d0c0');
    } else if(st==='last'){
      fill(px+26, py+40, 10, 2, '#8a5040');
    } else if(st==='god'){
      fill(px+24, py+38, 14, 3, '#8a5040');
      fill(px+32, py+37, 6, 2, skin);
    } else {
      fill(px+26, py+38, 10, 2, '#8a5040');
    }

    if(st==='hurt' || st==='last'){
      fill(px+40, py+34, 3, 8, '#a02828');
      fill(px+18, py+36, 2, 5, '#a02828');
    }

    if(G.godMode){
      const a = 0.35+Math.abs(Math.sin(G.time*5))*0.35;
      g.save(); g.globalAlpha=a;
      fill(px+2, py+2, 56, 2, C.gold);
      fill(px+2, py+58, 56, 2, C.gold);
      g.restore();
      text('GOD', px+30, py+60, 8, C.goldHi, 'center');
    }

    if(G.lives===0 && Math.sin(G.time*8)>0){
      fill(px+1, py+1, 58, 2, C.danger);
      fill(px+1, py+59, 58, 2, C.danger);
    }
  }

  function drawStatusBar(){
    const y = BAR_Y;
    const lastLife = G.lives===0;
    const p = G.player;
    const accent = weaponAccentOf(p);

    fill(0, y, VW, BAR_H, C.leather);
    fill(0, y, VW, 4, '#0a0806');
    fill(0, y+4, VW, 3, C.brass);
    fill(0, y+5, VW, 1, C.brassHi);
    fill(0, y+7, VW, 2, C.brassDim);
    fill(0, y+9, VW, 1, 'rgba(255,220,140,0.08)');
    stitch(0, y+12, VW);
    stitch(0, VH-4, VW);

    if(lastLife){
      g.save();
      g.globalAlpha = 0.10+Math.abs(Math.sin(G.time*6))*0.14;
      fill(0, y, VW, BAR_H, C.danger);
      g.restore();
    }

    // straps / wells
    strap(78, y+8, BAR_H-8);
    strap(268, y+8, BAR_H-8);
    strap(456, y+8, BAR_H-8);
    strap(742, y+8, BAR_H-8);

    drawPortrait(10, y+12);

    // SCORE + LIVES
    text(tr('hud.score'), 92, y+22, 8, C.brassDim);
    text(String(G.score).padStart(7,'0'), 92, y+44, 18, lastLife?'#ffd0a8':C.goldHi);
    const shown = lastLife ? 3 : Math.max(1, Math.min(5, G.lives));
    for(let i=0;i<shown;i++){
      const filled = lastLife ? i===0 : i < G.lives;
      if(lastLife && i===0) g.globalAlpha = 0.40+Math.abs(Math.sin(G.time*7))*0.60;
      drawPixelHeart(92 + i*20, y+52, filled, lastLife && i===0 ? 0.6+Math.sin(G.time*7)*0.4 : 0);
      g.globalAlpha = 1;
    }
    if(lastLife) text(tr('hud.lastLife'), 160, y+64, 8, C.danger);

    // 1UP COINS + FUNDS
    well(282, y+16, 166, 56, '#12100c');
    drawCoinIcon(288, y+22);
    text('1UP', 308, y+32, 8, C.brassDim);
    text(G.coins+'/'+G.COINS_PER_LIFE, 338, y+32, 10, C.goldHi);
    const coins = Math.max(0, Math.min(G.COINS_PER_LIFE, G.coins));
    for(let i=0;i<G.COINS_PER_LIFE;i++){
      const cx = 288+i*15, cy = y+42;
      fill(cx, cy, 12, 8, i<coins ? C.gold : 'rgba(70,60,40,0.4)');
      if(i<coins) fill(cx+2, cy+1, 8, 2, 'rgba(255,255,220,0.4)');
    }
    text(tr('hud.wallet'), 288, y+66, 8, C.brassDim);
    text(String(G.globalCoins).padStart(6,'0'), 430, y+66, 9, C.gold, 'right');

    // WEAPON HOLSTER
    well(470, y+16, 264, 56, '#12100c');
    fill(474, y+16, 4, 56, accent);
    drawWeaponIcon(484, y+24, accent, p.inSlug?'rocket':p.weapon, 1.15);
    const name = p.inSlug ? tr('vehicle.weapon') : tr(WEAPONS[p.weapon].nameKey);
    text(name, 540, y+32, 11, accent);

    if(p.inSlug){
      const hp = p.inSlug.hp, max = p.inSlug.maxHp;
      text(hp+'/'+max, 720, y+32, 10, C.mint, 'right');
      const ratio = hp/max;
      for(let i=0;i<12;i++){
        fill(540+i*14, y+42, 12, 8, (i+0.5)/12<=ratio ? (ratio<0.35?C.danger:C.mint) : 'rgba(70,60,40,0.4)');
      }
    } else {
      const weapon = WEAPONS[p.weapon];
      const max = weapon.ammo;
      const ammo = p.weapon==='pistol' ? max : Math.max(0,p.ammo);
      const low = p.weapon!=='pistol' && ammo <= max*0.2;
      if(p.weapon==='pistol'){
        drawInfinity(700, y+22, C.cream);
      } else {
        text(String(ammo), 720, y+32, 13, low?C.danger:C.cream, 'right');
      }
      const kind = p.weapon;
      for(let i=0;i<12;i++){
        drawShell(540+i*14, y+42, p.weapon==='pistol' || (i+0.5)/12 <= ammo/max, kind);
      }
    }

    // POUCHES — grenades / specials
    well(756, y+16, 194, 56, '#12100c');
    text('G', 766, y+30, 10, C.mint);
    const gCount = Math.max(0, p.grenades);
    for(let i=0;i<5;i++){
      drawGrenadeIcon(786+i*18, y+16, '#6ecf5a', i>=gCount);
    }
    text(String(gCount).padStart(2,'0'), 930, y+30, 10, C.cream, 'right');

    if(p.homingMissiles>0){
      text('T', 766, y+52, 9, C.cyan);
      text('x'+p.homingMissiles, 786, y+52, 9, C.cyan);
    }
    if(p.jetpackT>0){
      drawJetpackIcon(860, y+40, C.warn);
      text(String(Math.ceil(p.jetpackT))+'s', 884, y+52, 9, C.warn);
    }
    if(p.homingMissiles<=0 && p.jetpackT<=0){
      text('POUCH', 766, y+54, 8, C.brassDim);
    }

    if(G.companionActive){
      const remain = Math.max(0, G.companionT);
      fill(10, y+4, 60, 6, '#1b1524');
      fill(10, y+4, Math.round(60*(remain/60)), 6, C.violet);
      fill(72, y+4, 4, 6, C.violet);
    }
  }

  function drawCompanionFloat(){
    if(!G.companionActive) return;
    const remain = Math.max(0, G.companionT);
    const x=10, y=BAR_Y-36, w=168, h=28;
    fill(x, y, w, h, 'rgba(18,10,24,0.88)');
    fill(x, y, 3, h, C.violet);
    fill(x+8, y+5, 16, 18, '#1b1524');
    fill(x+10, y+3, 9, 6, '#2a2e38');
    fill(x+11, y+11, 3, 3, '#7cff6a');
    fill(x+16, y+11, 3, 3, '#7cff6a');
    text('MARQUIS', x+30, y+13, 8, '#e6d2ff');
    text(String(Math.ceil(remain)).padStart(2,'0')+'s', x+w-8, y+13, 8, C.cream, 'right');
    fill(x+30, y+18, 128, 5, '#1a1020');
    fill(x+30, y+18, Math.round(128*(remain/60)), 5, C.violet);
  }

  function drawPickupToast(){
    if(G.pickups.length<=0) return;
    const pickup = G.pickups[0];
    const isWeapon = !!WEAPONS[pickup.type];
    const color = pickup.type==='homing'?C.cyan:pickup.type==='grenades'?C.mint:pickup.type==='jetpack'?C.warn:'#ffe76a';
    const bounce = Math.round(Math.sin(G.time*8)*2);
    const w=200, h=36;
    const x=470, y=BAR_Y-h-8+bounce;
    fill(x+3, y+3, w, h, 'rgba(0,0,0,0.45)');
    fill(x, y, w, h, '#1a140c');
    fill(x, y, 5, h, color);
    fill(x, y, w, 2, color);
    if(isWeapon) drawWeaponIcon(x+12, y+8, color, pickup.type, 1);
    else if(pickup.type==='jetpack') drawJetpackIcon(x+12, y+8, color);
    else drawGrenadeIcon(x+14, y+8, color);
    text(tr('hud.nearby'), x+48, y+14, 8, color);
    const label = isWeapon ? tr(WEAPONS[pickup.type].nameKey)
      : (pickup.type==='homing'?tr('hud.guided',{count:10})
      : pickup.type==='jetpack'?tr('pickup.jetpack')
      : tr('hud.grenade',{count:6}));
    text(label, x+48, y+28, 11, C.cream);
  }

  function drawCombo(){
    if(!(G.combo.t>0 && G.combo.n>=2)) return;
    const punch = 1 + G.comboPunch*0.28;
    const accent = G.combo.n>=10?C.violet:G.combo.n>=6?'#ff6ad6':C.goldHi;
    const x = VW-150, y = BAR_Y-92;
    g.save();
    g.translate(x+70, y+36);
    g.scale(punch, punch);
    g.translate(-(x+70), -(y+36));
    // graffiti / stencil, no panel
    text(G.combo.n+'x', x+70, y+28, 28, accent, 'center');
    text('CHAIN', x+70, y+46, 10, C.cream, 'center');
    const bw=110, bh=6;
    fill(x+15, y+54, bw, bh, 'rgba(0,0,0,0.45)');
    fill(x+15, y+54, Math.round(bw*(G.combo.t/2.2)), bh, accent);
    g.restore();
  }

  function drawBossBar(){
    if(!(G.boss && G.boss.state!=='enter')) return;
    const hp = G.bossHpShown || G.boss.hp;
    const max = G.boss.maxHp;
    const crit = hp < max*0.35;
    const y = 10;
    // torn wanted tape
    fill(80, y, VW-160, 26, '#1a100c');
    fill(80, y, VW-160, 3, crit?C.danger:'#c45a38');
    fill(80, y+23, VW-160, 3, '#0a0604');
    // side ticks
    for(let i=0;i<8;i++){
      fill(86+i*10, y+4, 6, 6, i%2? '#e8b84a':'#2a1810');
      fill(VW-92-i*10, y+4, 6, 6, i%2? '#e8b84a':'#2a1810');
    }
    text(tr(G.boss.nameKey||'boss.name'), 170, y+18, 10, '#ffb3a0');
    const bx=310, by=y+8, bw=420, bh=10;
    fill(bx-1, by-1, bw+2, bh+2, '#0a0604');
    fill(bx, by, Math.round(bw*((G.bossHpGhost||hp)/max)), bh, 'rgba(255,180,140,0.35)');
    fill(bx, by, Math.round(bw*(hp/max)), bh, crit?C.danger:'#e04a32');
    fill(bx, by, Math.round(bw*(hp/max)), 2, 'rgba(255,255,255,0.25)');
    text(Math.max(0,Math.round((hp/max)*100))+'%', VW-96, y+18, 10, crit?C.danger:C.cream, 'right');
  }

  function drawMissionTag(){
    if(G.mode!=='arcade') return;
    if(G.boss) return;
    if(G.survChatMsg) return;
    if(G.showTutorial) return;
    text('DESERT STORM', VW/2, 22, 10, C.brassDim, 'center');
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
    const bx=12, by=12, bw=340, bh=56;
    fill(bx, by, bw, bh, 'rgba(12,10,8,0.92)');
    fill(bx, by, 4, bh, ac);
    // radio
    fill(bx+10, by+8, 40, 40, '#1a1814');
    fill(bx+14, by+12, 32, 20, isE?'#4a1818':'#182838');
    for(let i=0;i<5;i++) fill(bx+16, by+36+i*2, 28, 1, '#3a342c');
    fill(bx+46, by+10, 3, 14, '#8a8a80');
    text(tr(isE?'dialogue.enemyName':'dialogue.heroName'), bx+60, by+20, 8, '#fff0a8');
    text(G.survChatMsg, bx+60, by+40, 10, C.cream);
    g.restore();
  }

  function drawBossCard(){
    if(!(G.bossCardT>0 && G.boss)) return;
    const a = Math.min(1,(3.2-G.bossCardT)*3);
    const l = Math.min(1, G.bossCardT*2);
    const alpha = a*l;
    g.save();
    g.globalAlpha = alpha*0.75;
    fill(0,0,VW,22,'#000');
    fill(0,VH-22,VW,22,'#000');
    g.restore();

    g.save();
    g.globalAlpha = alpha;
    const bw=280, bh=168;
    const bx=(VW-bw)/2, by=70;
    fill(bx+6, by+6, bw, bh, 'rgba(0,0,0,0.45)');
    fill(bx, by, bw, bh, '#e8d2a4');
    fill(bx+8, by+8, bw-16, bh-16, '#d8c090');
    // wanted header
    fill(bx, by, bw, 28, '#6a1810');
    text(tr('boss.warning'), VW/2, by+20, 14, '#f4d27a', 'center');
    // mugshot
    fill(bx+18, by+40, 70, 78, '#2a2218');
    fill(bx+28, by+58, 50, 40, '#4a3a28');
    fill(bx+36, by+50, 34, 16, '#1a1410');
    fill(bx+40, by+66, 8, 8, '#c45a3a');
    fill(bx+58, by+66, 8, 8, '#c45a3a');
    fill(bx+44, by+84, 26, 6, '#1a1410');
    // bullet holes
    fill(bx+16, by+36, 5, 5, '#1a1008');
    fill(bx+bw-28, by+120, 6, 6, '#1a1008');
    text(tr(G.boss.nameKey||'boss.name'), bx+100, by+70, 14, '#3a1810');
    const qi = Math.min(3, Math.floor((3.2-G.bossCardT)/0.8)+1);
    text(tr('boss.taunt'+qi), bx+100, by+92, 9, '#5a3020');
    text('$ 50.000  REWARD', bx+100, by+130, 9, '#6a1810');
    g.restore();
  }

  function drawSurvivalChrome(){
    if(G.mode!=='survival') return;

    if(G.survEdgeGlow>0){
      g.save();
      g.globalAlpha = G.survEdgeGlow;
      const edgeW=18;
      const grad=g.createLinearGradient(0,0,edgeW,0);
      grad.addColorStop(0,'rgba(255,68,0,0.85)'); grad.addColorStop(1,'transparent');
      g.fillStyle=grad; g.fillRect(0,0,edgeW,BAR_Y);
      const grad2=g.createLinearGradient(VW,0,VW-edgeW,0);
      grad2.addColorStop(0,'rgba(255,68,0,0.85)'); grad2.addColorStop(1,'transparent');
      g.fillStyle=grad2; g.fillRect(VW-edgeW,0,edgeW,BAR_Y);
      g.restore();
    }

    if(G.survWaveClearT>0){
      const t=1-G.survWaveClearT;
      g.save(); g.globalAlpha=(1-t)*0.55;
      g.strokeStyle='#ffcc33'; g.lineWidth=3*(1-t);
      g.beginPath(); g.arc(VW/2,VH/2-20,t*480,0,Math.PI*2); g.stroke();
      g.restore();
    }

    if(G.survStreak>=3){
      const a=Math.min(1,G.survStreakT/1.5);
      g.save(); g.globalAlpha=a;
      const sc=G.survStreak>=20?'#0ff':G.survStreak>=16?'#f0f':G.survStreak>=12?'#f44':G.survStreak>=8?'#f80':'#ff0';
      const sl=G.survStreak>=20?'LEGENDARY':G.survStreak>=16?'GODLIKE':G.survStreak>=12?'RAMPAGE':G.survStreak>=8?'UNSTOPPABLE':'KILL STREAK';
      text(sl, VW/2, (G.boss&&G.boss.state!=='enter')?58:34, 14, sc, 'center');
      text('x'+G.survStreak, VW/2, (G.boss&&G.boss.state!=='enter')?80:56, 18, sc, 'center');
      g.restore();
    }

    const topY = (G.boss&&G.boss.state!=='enter') ? 52 : (G.survStreak>=3?74:28);
    if(G.wave>0 && G.waveBanner<=0){
      text(tr('hud.wave',{number:G.wave}), VW/2, topY, 13, '#ffae42', 'center');
    }

    if(G.waveBanner>0){
      const a=G.waveBanner>0.4?1:G.waveBanner/0.4;
      const sc=G.waveBanner>1.8?1+(G.waveBanner-1.8)*4:1;
      g.save(); g.globalAlpha=a;
      text(tr('hud.wave',{number:G.wave}), VW/2, VH/2-80, Math.round(46*Math.min(sc,1.3)), G.isBossWave?C.danger:'#ffae42', 'center');
      if(G.isBossWave) text(tr('hud.bossWave'), VW/2, VH/2-40, Math.round(24*Math.min(sc,1.2)), '#ff2222', 'center');
      g.restore();
    } else if(G.waveBreakT>0 && G.wave>0){
      text(tr('hud.getReady'), VW/2, VH/2-70, 24, C.cream, 'center');
    }
  }

  function drawHurtFlash(){
    if(G.hurtFlash<=0) return;
    g.save();
    g.globalAlpha = Math.min(0.48, G.hurtFlash*0.85);
    const vg=g.createRadialGradient(VW/2,VH/2,VH*0.28,VW/2,VH/2,VH*0.78);
    vg.addColorStop(0,'rgba(180,20,10,0)');
    vg.addColorStop(1,'rgba(180,20,10,1)');
    g.fillStyle=vg; g.fillRect(0,0,VW,BAR_Y);
    g.restore();
  }

  function drawHUD(){
    drawHurtFlash();
    drawSurvivalChrome();
    drawMissionTag();
    drawBossBar();
    drawBossCard();
    drawChat();
    drawCombo();
    drawPickupToast();
    drawCompanionFloat();
    drawStatusBar();
  }

  function paper(x,y,w,h){
    fill(x+4, y+4, w, h, 'rgba(0,0,0,0.35)');
    fill(x, y, w, h, '#e8d2a4');
    fill(x+6, y+6, w-12, h-12, '#d8c090');
    fill(x, y, w, 4, '#6a1810');
  }

  function drawMiniTutorial(){
    if(!G.showTutorial) return;
    const t = G.tutorial;
    if(!t) return;
    const m = t.mini;
    const cx = VW/2, cy = VH/2 - 20;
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
      paper(cx-190, cy-54, 380, 108);
      text('COINS = EXTRA LIFE', cx, cy-12, 16, '#6a1810', 'center');
      text('Collect 10 coins per life', cx, cy+20, 11, '#3a1810', 'center');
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
      g.restore();
    }

    if(m.step < stepLabels.length){
      const s = stepLabels[m.step];
      paper(cx-230, cy-96, 460, 176);
      text('DRILL  '+String(m.step+1).padStart(2,'0')+' / 09', cx, cy-74, 9, '#6a1810', 'center');
      text(s.label, cx, cy-46, 18, '#3a1810', 'center');
      if(s.sub) text(s.sub, cx, cy-24, 11, '#5a3020', 'center');

      const btnY = cy-4;
      const drawKey = function(key, xOff, isSpace){
        const img = isSpace ? keyKeyboardSpaceImg : keyKeyboardImg;
        const baseW = img.naturalWidth || (isSpace ? 64 : 32);
        const imgH = img.naturalHeight || 32;
        g.font = 'bold '+Math.round(14)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
        g.textAlign = 'center';
        const textW = g.measureText(key).width;
        const imgW = Math.max(baseW, textW+20);
        g.fillStyle = 'rgba(0,0,0,0.25)';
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
        text('+', cx, btnY+18, 12, '#3a1810', 'center');
        drawKey(s.key2, 44, false);
      } else if(s.key2){
        drawKey(s.key1, -40, s.key1==='SPACE');
        text('OR', cx, btnY+18, 10, '#3a1810', 'center');
        drawKey(s.key2, 40, false);
      } else {
        drawKey(s.key1, 0, s.key1==='SPACE');
      }

      const dotY = cy+52;
      for(let i = 0; i < stepLabels.length; i++){
        const dx = cx-64+i*16;
        const on = i < m.step, cur = i===m.step;
        fill(dx, dotY, 8, 8, on?'#3a8a30':cur?'#6a1810':'#8a7a58');
      }
    } else {
      paper(cx-220, cy-50, 440, 100);
      text('★  NOW EXPLORE!  ★', cx, cy-8, 18, '#6a1810', 'center');
      text('→  MOVE FORWARD  →', cx, cy+24, 13, '#3a1810', 'center');
    }
    g.restore();
  }

  function drawTankDismountPrompt(){
    if(!G.showTankDismount) return;
    const w=300, h=34;
    const x=(VW-w)/2, y=BAR_Y-h-10;
    fill(x, y, w, h, 'rgba(12,10,8,0.9)');
    fill(x, y, w, 2, C.cyan);
    text('GET OUT', x+14, y+22, 10, '#aef4ff');
    const chip = function(key, cx0, cw){
      fill(cx0, y+7, cw, 20, '#ffe45f');
      fill(cx0, y+7, cw, 2, '#fff4b0');
      g.font = 'bold '+Math.round(9)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
      g.textAlign = 'center';
      g.fillStyle = '#1a1408';
      g.fillText(key, cx0+cw/2, y+22);
    };
    chip('↓', x+110, 24);
    text('+', x+148, y+22, 10, C.cream, 'center');
    chip('JUMP', x+160, 52);
  }

  function drawHelpScreen(){
    if(!G.showHelp) return;
    fill(0,0,VW,VH,'rgba(12,8,6,0.88)');
    paper(80, 18, VW-160, 50);
    text('FIELD MANUAL', VW/2, 50, 20, '#6a1810', 'center');

    const rows = [
      ['01', 'MOVE', '#3a1810'],
      ['02', 'COMBAT', '#3a1810'],
      ['03', 'VEHICLE', '#2a4a20'],
      ['04', 'SYSTEM', '#3a3020'],
      ['05', 'SPIDER-TANK', '#6a3010']
    ];
    for(let i = 0; i < rows.length; i++){
      const y = 86+i*70;
      paper(110, y, 740, 60);
      text(rows[i][0], 132, y+36, 12, '#6a1810');
      drawHelpDiagram(i, 186, y+8);
      text(rows[i][1], 300, y+36, 12, rows[i][2]);
    }
    text('Tip: Rebind controls in Settings (ESC)', VW/2, 456, 11, C.gold, 'center');
    text('Press ESC or click to close', VW/2, 500, 13, C.cream, 'center');
  }

  function drawHelpKey(label, x, y, w){
    const width = w || 28;
    fill(x, y, width, 22, '#2a2418');
    fill(x, y, width, 2, '#8a7a58');
    g.strokeStyle = '#c4a056';
    g.strokeRect(x+0.5, y+0.5, width-1, 21);
    text(label, x+width/2, y+15, 9, C.cream, 'center');
  }

  function drawHelpDiagram(index, x, y){
    if(index===0){
      drawHelpKey('W', x+30, y, 26); drawHelpKey('A', x, y+24, 26);
      drawHelpKey('S', x+30, y+24, 26); drawHelpKey('D', x+60, y+24, 26);
    } else if(index===1){
      drawHelpKey('J', x, y+16, 28); drawWeaponIcon(x+38, y+18, '#ffe76a', 'mg', 1);
      fill(x+72, y+24, 18, 2, '#ffb347');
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
    vig.addColorStop(1,'rgba(0,0,0,0.32)');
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
    if(G.boss){G.boss=null;G.bossTriggered=false;G.bossHpShown=0;G.bossHpGhost=0;}
    else{G.boss={state:'fight',hp:800,maxHp:1000,nameKey:'boss.name'};G.bossTriggered=true;G.bossCardT=3.2;G.bossHpShown=1000;G.bossHpGhost=1000;}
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
