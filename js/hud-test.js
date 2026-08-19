(function(){
  'use strict';

  // --- Canvas ---
  const canvas = document.getElementById('c');
  const g = canvas.getContext('2d');
  const VW = 960, VH = 540;

  // --- Keyboard key images (loaded from parent assets) ---
  const keyKeyboardImg = new Image();
  keyKeyboardImg.src = 'assets/ui/key_keyboard01.png';
  const keyKeyboardSpaceImg = new Image();
  keyKeyboardSpaceImg.src = 'assets/ui/key_keyboard01_space.png';

  // --- Pixel icon primitives ---
  function drawWeaponIcon(x,y,color,type){
    g.save(); g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#d8e1e8';
    if(type==='rocket'){g.fillRect(0,4,19,5);g.fillStyle=color;g.fillRect(15,2,6,9);g.fillStyle='#59636d';g.fillRect(4,9,5,4);}
    else if(type==='spread'){g.fillRect(0,4,14,5);g.fillStyle=color;g.fillRect(12,1,8,2);g.fillRect(12,5,10,2);g.fillRect(12,9,8,2);g.fillStyle='#59636d';g.fillRect(5,9,5,4);}
    else if(type==='flame'){g.fillRect(0,4,16,5);g.fillStyle='#59636d';g.fillRect(4,9,5,4);g.fillStyle=color;g.fillRect(16,3,5,7);g.fillRect(21,5,3,3);}
    else if(type==='mg'){g.fillRect(0,3,20,5);g.fillStyle=color;g.fillRect(15,1,9,3);g.fillStyle='#59636d';g.fillRect(5,8,5,5);g.fillRect(12,8,3,3);}
    else if(type==='grenades'){g.fillRect(7,0,6,3);g.fillRect(11,2,5,2);g.fillStyle=color;g.fillRect(3,4,13,11);g.fillRect(5,2,9,15);g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(6,5,3,7);}
    else if(type==='homing'){g.fillRect(0,4,19,5);g.fillStyle=color;g.fillRect(15,2,6,9);g.fillRect(18,0,5,4);g.fillStyle='#59636d';g.fillRect(4,9,5,4);}
    else{g.fillRect(4,3,14,5);g.fillStyle=color;g.fillRect(15,2,8,3);g.fillStyle='#59636d';g.fillRect(7,8,5,5);}
    g.restore();
  }

  function drawGrenadeIcon(x,y,color){
    g.save(); g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#d6dde3'; g.fillRect(7,0,6,3); g.fillRect(11,2,5,2);
    g.fillStyle=color; g.fillRect(3,4,13,11); g.fillRect(5,2,9,15);
    g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(6,5,3,7);
    g.restore();
  }

  function drawCoinIcon(x,y){
    g.save(); g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#8a5a12'; g.fillRect(0,0,14,14); g.fillRect(1,-1,12,16); g.fillRect(-1,1,16,12);
    g.fillStyle='#d7a719'; g.fillRect(2,2,10,10); g.fillRect(3,1,8,12); g.fillRect(1,3,12,8);
    g.fillStyle='#ffd700'; g.fillRect(4,4,6,6);
    g.fillStyle='#ffe98a'; g.fillRect(5,3,3,8); g.fillRect(3,5,8,3);
    g.restore();
  }

  // --- Modern pixel HUD primitives ---
  const HUD_COLORS = {
    ink: '#05090f',
    panel: '#09121b',
    panelHi: '#101f2b',
    cyan: '#56e6ff',
    cyanSoft: '#b8f5ff',
    amber: '#ffc857',
    red: '#ff4f5e',
    green: '#73f59a',
    violet: '#c78cff',
    white: '#f4f8f2',
    muted: '#78909d'
  };

  function pixelText(str,x,y,size,color,align,opts){
    opts=opts||{};
    g.save();
    g.font=(opts.bold===false?'':'bold ')+Math.round(size)+'px "Press Start 2P","Courier New",monospace';
    g.textAlign=align||'left';
    g.textBaseline=opts.baseline||'alphabetic';
    if(opts.shadow!==false){
      g.fillStyle=opts.shadowColor||'rgba(0,0,0,0.92)';
      g.fillText(String(str),Math.round(x)+2,Math.round(y)+2);
    }
    g.fillStyle=color||HUD_COLORS.white;
    g.fillText(String(str),Math.round(x),Math.round(y));
    g.restore();
  }

  function cutPanelPath(x,y,w,h,cut){
    cut=cut||7;
    g.beginPath();
    g.moveTo(x+cut,y); g.lineTo(x+w-cut,y); g.lineTo(x+w,y+cut);
    g.lineTo(x+w,y+h-cut); g.lineTo(x+w-cut,y+h); g.lineTo(x+cut,y+h);
    g.lineTo(x,y+h-cut); g.lineTo(x,y+cut); g.closePath();
  }

  function pixelPanel(x,y,w,h,accent,opts){
    opts=opts||{};
    const cut=opts.cut===undefined?7:opts.cut;
    g.save();
    const baseAlpha=g.globalAlpha;
    cutPanelPath(x+4,y+4,w,h,cut);
    g.fillStyle='rgba(0,0,0,0.48)'; g.fill();
    cutPanelPath(x,y,w,h,cut);
    const grd=g.createLinearGradient(x,y,x,y+h);
    grd.addColorStop(0,opts.light||'rgba(16,31,43,0.96)');
    grd.addColorStop(0.5,opts.fill||'rgba(7,16,25,0.94)');
    grd.addColorStop(1,opts.dark||'rgba(3,8,14,0.97)');
    g.fillStyle=grd; g.fill();
    g.strokeStyle=opts.danger?'rgba(255,79,94,0.88)':'rgba(128,166,181,0.64)';
    g.lineWidth=1; g.stroke();
    g.globalAlpha=baseAlpha*0.78; g.fillStyle=accent; g.fillRect(x+cut,y,w-cut*2,2);
    g.globalAlpha=baseAlpha*0.18; g.fillStyle='#fff'; g.fillRect(x+cut+1,y+3,w-cut*2-2,1);
    g.globalAlpha=baseAlpha*0.08;
    for(let sy=y+8;sy<y+h-4;sy+=5) g.fillRect(x+5,sy,w-10,1);
    g.globalAlpha=baseAlpha;
    g.fillStyle=accent;
    g.fillRect(x,y+cut,3,Math.max(3,h-cut*2));
    g.fillRect(x+7,y+h-3,18,3);
    g.fillRect(x+w-25,y+h-3,18,3);
    g.fillStyle='rgba(255,255,255,0.72)';
    g.fillRect(x+7,y+4,2,2); g.fillRect(x+w-9,y+4,2,2);
    g.restore();
  }

  function compactPanel(x,y,w,h,accent,opts){
    opts=opts||{};
    const cut=opts.cut||4;
    g.save();
    cutPanelPath(x+3,y+3,w,h,cut);
    g.fillStyle='rgba(0,0,0,0.52)'; g.fill();
    cutPanelPath(x,y,w,h,cut);
    g.fillStyle=opts.danger?'rgba(24,8,13,0.94)':'rgba(4,11,17,0.94)'; g.fill();
    g.strokeStyle=opts.danger?'rgba(255,79,94,0.9)':'rgba(113,147,160,0.62)';
    g.lineWidth=1; g.stroke();
    g.fillStyle=accent;
    g.fillRect(x+cut,y,Math.min(58,w-2*cut),2);
    g.fillRect(x,y+cut,2,Math.max(4,h-cut*2));
    g.fillRect(x+8,y+h-2,18,2);
    g.fillRect(x+w-26,y+h-2,18,2);
    g.fillStyle='rgba(255,255,255,0.08)';
    for(let sy=y+7;sy<y+h-4;sy+=6) g.fillRect(x+5,sy,w-10,1);
    g.fillStyle='rgba(255,255,255,0.6)';
    g.fillRect(x+6,y+4,2,2); g.fillRect(x+w-8,y+4,2,2);
    g.restore();
  }

  function drawMicroLabel(label,x,y,color,align){
    pixelText(label,x,y,6,color||HUD_COLORS.muted,align||'left',{shadow:false});
  }

  function drawPixelMeter(x,y,w,h,value,max,color,segments){
    const count=segments||12;
    const ratio=max>0?Math.max(0,Math.min(1,value/max)):1;
    const gap=2;
    g.save();
    g.fillStyle='rgba(0,0,0,0.72)'; g.fillRect(x-2,y-2,w+4,h+4);
    g.fillStyle='rgba(111,137,148,0.2)'; g.fillRect(x,y,w,h);
    const cell=(w+gap)/count;
    for(let i=0;i<count;i++){
      const cw=Math.max(1,Math.floor(cell-gap));
      const active=(i+0.25)/count<=ratio;
      g.fillStyle=active?color:'rgba(85,105,114,0.22)';
      g.fillRect(Math.round(x+i*cell),y,cw,h);
      if(active&&h>=5){
        g.fillStyle='rgba(255,255,255,0.34)';
        g.fillRect(Math.round(x+i*cell)+1,y+1,Math.max(0,cw-2),1);
      }
    }
    g.restore();
  }

  function drawWeaponIconLarge(x,y,color,type,scale){
    g.save();
    g.translate(Math.round(x),Math.round(y));
    g.scale(scale||1.6,scale||1.6);
    drawWeaponIcon(0,0,color,type);
    g.restore();
  }

  function drawMarineBadge(x,y,accent,danger){
    g.save();
    g.fillStyle='rgba(0,0,0,0.58)'; g.fillRect(x,y,48,48);
    g.strokeStyle=danger?HUD_COLORS.red:'rgba(86,230,255,0.45)';
    g.strokeRect(x+0.5,y+0.5,47,47);
    g.fillStyle=danger?'#5a1d24':'#173748';
    g.fillRect(x+11,y+9,26,8); g.fillRect(x+8,y+17,32,13);
    g.fillStyle=danger?'#ff6b6b':'#8eefff';
    g.fillRect(x+13,y+13,22,4); g.fillRect(x+12,y+21,8,4); g.fillRect(x+28,y+21,8,4);
    g.fillStyle='#02070b';
    g.fillRect(x+15,y+22,4,3); g.fillRect(x+29,y+22,4,3);
    g.fillStyle=accent; g.fillRect(x+5,y+36,38,3);
    pixelText('P1',x+24,y+45,7,HUD_COLORS.white,'center',{shadow:false});
    g.restore();
  }

  function drawLifePip(x,y,active,danger){
    g.save(); g.translate(Math.round(x),Math.round(y));
    const c=active?(danger?HUD_COLORS.red:HUD_COLORS.cyan):'rgba(102,122,132,0.22)';
    g.fillStyle=c;
    g.fillRect(4,0,8,2); g.fillRect(2,2,12,2); g.fillRect(0,4,16,5);
    g.fillRect(2,9,12,2); g.fillRect(5,11,6,2);
    if(active){g.fillStyle='rgba(255,255,255,0.55)';g.fillRect(4,3,4,2);}
    g.restore();
  }

  function drawPlayerStatus(accent,lastLife,pulse){
    const x=12,y=12,w=276,h=76;
    compactPanel(x,y,w,h,lastLife?HUD_COLORS.red:accent,{danger:lastLife});
    g.save();
    g.translate(x+10,y+13); g.scale(0.82,0.82);
    drawMarineBadge(0,0,lastLife?HUD_COLORS.red:accent,lastLife);
    g.restore();

    drawMicroLabel('P1 // SCORE',x+58,y+16,lastLife?HUD_COLORS.red:HUD_COLORS.cyanSoft);
    pixelText(String(G.score).padStart(7,'0'),x+58,y+39,14,HUD_COLORS.white,'left');
    g.fillStyle=lastLife?HUD_COLORS.red:HUD_COLORS.green; g.fillRect(x+w-51,y+11,4,4);
    drawMicroLabel(lastLife?'CRITICAL':'ACTIVE',x+w-10,y+16,lastLife?HUD_COLORS.red:HUD_COLORS.green,'right');
    drawMicroLabel('BANK',x+w-10,y+28,HUD_COLORS.muted,'right');
    pixelText(String(G.globalCoins).padStart(6,'0'),x+w-10,y+40,8,HUD_COLORS.amber,'right');

    g.fillStyle='rgba(123,153,166,0.25)'; g.fillRect(x+57,y+47,w-67,1);
    drawMicroLabel(lastLife?'LAST':'RES',x+58,y+66,lastLife?HUD_COLORS.red:HUD_COLORS.muted);
    if(lastLife){
      g.save(); g.globalAlpha=0.45+pulse*0.55;
      drawLifePip(x+88,y+55,true,true); g.restore();
    } else {
      for(let i=0;i<5;i++) drawLifePip(x+82+i*17,y+55,i<Math.max(0,Math.min(5,G.lives)),false);
    }
    const meterX=x+169,meterY=y+61,meterW=58;
    drawMicroLabel('NEXT',meterX,y+57,HUD_COLORS.amber);
    drawPixelMeter(meterX,meterY,meterW,5,G.coins,G.COINS_PER_LIFE,HUD_COLORS.amber,10);
    pixelText(G.coins+'/'+G.COINS_PER_LIFE,x+w-10,y+67,6,HUD_COLORS.amber,'right',{shadow:false});
  }

  function drawWeaponStatus(weaponAccent){
    const p=G.player;
    const x=672,y=12,w=276,h=76;
    const weapon=p.inSlug?null:WEAPONS[p.weapon];
    const ammo=p.inSlug?p.inSlug.hp:(p.weapon==='pistol'?'∞':Math.max(0,p.ammo));
    const ammoMax=p.inSlug?p.inSlug.maxHp:(weapon?weapon.ammo:1);
    const danger=!p.inSlug&&p.weapon!=='pistol'&&Number(ammo)<=ammoMax*0.2;
    compactPanel(x,y,w,h,danger?HUD_COLORS.red:weaponAccent,{danger:danger});

    g.fillStyle='rgba(0,0,0,0.52)'; g.fillRect(x+10,y+13,46,42);
    g.strokeStyle='rgba(123,158,172,0.42)'; g.strokeRect(x+10.5,y+13.5,45,41);
    g.fillStyle=weaponAccent; g.fillRect(x+10,y+13,2,42);
    drawWeaponIconLarge(x+18,y+27,weaponAccent,p.inSlug?'rocket':p.weapon,1.4);
    drawMicroLabel('PRIMARY // '+String(weaponList.indexOf(p.weapon)+1).padStart(2,'0'),x+68,y+16,weaponAccent);
    pixelText(p.inSlug?tr('vehicle.weapon'):tr(weapon.nameKey),x+68,y+35,9,HUD_COLORS.white,'left');
    drawMicroLabel(p.inSlug?'ARMOR':'AMMO',x+w-12,y+16,danger?HUD_COLORS.red:HUD_COLORS.muted,'right');
    pixelText(String(ammo),x+w-11,y+38,18,danger?HUD_COLORS.red:HUD_COLORS.white,'right');
    drawPixelMeter(x+68,y+44,w-80,6,p.weapon==='pistol'?1:Number(ammo),p.weapon==='pistol'?1:ammoMax,danger?HUD_COLORS.red:weaponAccent,14);

    g.fillStyle='rgba(123,153,166,0.25)'; g.fillRect(x+68,y+55,w-79,1);
    const secondaryColor=p.jetpackT>0?'#ffb347':p.homingMissiles>0?HUD_COLORS.cyan:HUD_COLORS.green;
    const secondaryCount=p.inSlug?p.inSlug.hp:p.jetpackT>0?Math.ceil(p.jetpackT):(p.homingMissiles>0?p.homingMissiles:p.grenades);
    drawGrenadeIcon(x+70,y+57,secondaryColor);
    drawMicroLabel(p.jetpackT>0?'JETPACK':p.homingMissiles>0?'HOMING':'ORDNANCE',x+94,y+66,secondaryColor);
    pixelText(String(Math.max(0,secondaryCount)).padStart(2,'0'),x+w-11,y+68,9,HUD_COLORS.white,'right');
  }

  function drawModeChip(){
    if(G.mode!=='survival') return;
    const x=398,y=12,w=164,h=30;
    compactPanel(x,y,w,h,HUD_COLORS.amber,{cut:4});
    drawMicroLabel('MODE // SURVIVAL',x+10,y+13,HUD_COLORS.amber);
    pixelText('W'+String(G.wave||0).padStart(2,'0'),x+w-9,y+22,9,HUD_COLORS.white,'right');
  }

  function drawPickupNotice(){
    if(!G.pickups.length) return;
    const pickup=G.pickups[0];
    const isWeapon=!!WEAPONS[pickup.type];
    const color=pickup.type==='homing'?HUD_COLORS.cyan:pickup.type==='grenades'?HUD_COLORS.green:HUD_COLORS.amber;
    const x=722,y=96,w=226,h=46;
    compactPanel(x,y,w,h,color,{cut:4});
    drawMicroLabel('NEARBY // PICKUP',x+10,y+13,color);
    if(isWeapon) drawWeaponIconLarge(x+12,y+22,color,pickup.type,1.05);
    else {g.save();g.translate(x+14,y+21);g.scale(.82,.82);drawGrenadeIcon(0,0,color);g.restore();}
    const label=isWeapon?tr(WEAPONS[pickup.type].nameKey):(pickup.type==='homing'?tr('hud.guided',{count:10}):pickup.type==='jetpack'?tr('pickup.jetpack'):tr('hud.grenade',{count:6}));
    pixelText(label,x+48,y+31,8,HUD_COLORS.white,'left');
    pixelText('»',x+w-10,y+31,11,color,'right');
    if(isWeapon) drawMicroLabel('EQ '+tr(WEAPONS[G.player.weapon].nameKey),x+48,y+41,HUD_COLORS.muted);
  }

  function drawComboStatus(){
    if(!(G.combo.t>0&&G.combo.n>=2)) return;
    const y=G.mode==='survival'?48:12;
    const x=389,w=182,h=32;
    const color=G.combo.n>=8?HUD_COLORS.amber:HUD_COLORS.cyan;
    compactPanel(x,y,w,h,color,{cut:4});
    drawMicroLabel('CHAIN',x+10,y+13,color);
    pixelText(String(G.combo.n).padStart(2,'0')+'x',x+w-10,y+22,11,HUD_COLORS.white,'right');
    drawPixelMeter(x+10,y+22,108,4,G.combo.t,2.2,color,10);
  }

  function drawCompanionStatus(){
    if(!G.companionActive) return;
    const x=12,y=G.boss?VH-94:VH-50,w=204,h=36;
    compactPanel(x,y,w,h,HUD_COLORS.violet,{cut:4});
    g.fillStyle='#241633'; g.fillRect(x+8,y+7,25,22);
    g.fillStyle='#39404a'; g.fillRect(x+12,y+7,17,8); g.fillRect(x+10,y+14,21,12);
    g.fillStyle=HUD_COLORS.green; g.fillRect(x+14,y+18,3,3); g.fillRect(x+24,y+18,3,3);
    drawMicroLabel('ALLY // DRONE',x+42,y+12,HUD_COLORS.violet);
    pixelText('MARQUIS',x+42,y+25,8,HUD_COLORS.white,'left');
    const remain=Math.ceil(30+Math.sin(G.time)*10);
    pixelText(String(remain),x+w-9,y+25,8,HUD_COLORS.violet,'right');
    drawPixelMeter(x+42,y+29,w-53,3,remain,60,HUD_COLORS.violet,12);
  }

  function drawBossStatus(){
    if(!(G.boss&&G.boss.state!=='enter')) return;
    const x=200,y=VH-52,w=560,h=36;
    const ratio=G.boss.maxHp?G.boss.hp/G.boss.maxHp:0;
    const color=ratio<0.35?'#ff2f58':'#ff654f';
    compactPanel(x,y,w,h,color,{danger:true,cut:4});
    drawMicroLabel('BOSS',x+11,y+13,color);
    pixelText(tr(G.boss.nameKey||'boss.name'),x+70,y+15,8,HUD_COLORS.white,'left');
    pixelText(Math.ceil(ratio*100)+'%',x+w-10,y+15,7,color,'right');
    drawPixelMeter(x+11,y+23,w-22,6,G.boss.hp,G.boss.maxHp,color,24);
  }

  function drawGodMode(){
    if(!G.godMode) return;
    const x=VW-154,y=G.boss?VH-84:VH-38,w=142,h=23;
    compactPanel(x,y,w,h,HUD_COLORS.green,{cut:3});
    g.fillStyle=HUD_COLORS.green; g.fillRect(x+8,y+8,5,5);
    drawMicroLabel('GOD MODE',x+w-8,y+15,HUD_COLORS.green,'right');
  }

  // --- Fake i18n (minimal) ---
  const FAKE_TR = {
    'hud.coinsTotal': 'TOTAL',
    'hud.wave': 'WAVE {number}',
    'hud.bossWave': 'BOSS WAVE',
    'hud.getReady': 'GET READY',
    'hud.chain': '{count}x CHAIN',
    'hud.god': 'GOD MODE',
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
  };
  function tr(key, vars){
    let s = FAKE_TR[key] || key;
    if(vars) for(const k in vars) s = s.replace('{'+k+'}', vars[k]);
    return s;
  }

  // --- Mock state ---
  const WEAPONS = {
    pistol: {nameKey:'weapon.pistol', ammo:999, firing:{interval:0.18}},
    mg: {nameKey:'weapon.mg', ammo:200, firing:{interval:0.07}},
    spread: {nameKey:'weapon.spread', ammo:80, firing:{interval:0.22}},
    rocket: {nameKey:'weapon.rocket', ammo:30, firing:{interval:0.45}},
    flame: {nameKey:'weapon.flame', ammo:150, firing:{interval:0.05}},
    grenades: {nameKey:'weapon.grenades', ammo:20, firing:{interval:0.8}},
    homing: {nameKey:'weapon.homing', ammo:24, firing:{interval:0.6}},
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
      player: {
        x: 1200, y: 420,
        weapon: 'pistol',
        ammo: 999,
        inSlug: null,
        jetpackT: 0,
        homingMissiles: 0,
        grenades: 4,
        characterId: 'juan_p',
      },
      pickups: [],
      boss: null,
      bossTriggered: false,
      survEdgeGlow: 0,
      survWaveClearT: 0,
      survStreak: 0,
      survStreakT: 0,
      survScorePulse: 0,
      wave: 0,
      waveBanner: 0,
      waveBreakT: 0,
      survChatMsg: null,
      survChatT: 0,
      survChatSide: 'enemy',
      survChatPortrait: 0,
      companionActive: false,
      showTutorial: false,
      showHelp: false,
      showTankDismount: false,
      tutorial: {
        mini: { step: 0, finished: false, splashT: 0 },
        coinMsgT: 0,
        completed: {},
      },
    };
  }

  let G = makeG();
  window.G = G;

  // --- HUD (extracted from game.js) ---
  function drawHUD(){
    const p=G.player;
    let weaponAccent=p.inSlug?HUD_COLORS.green:
      p.weapon==='spread'?HUD_COLORS.cyan:
      p.weapon==='rocket'?'#ff6845':
      p.weapon==='flame'?'#ff9a38':
      p.weapon==='mg'?HUD_COLORS.amber:
      p.weapon==='homing'?HUD_COLORS.violet:HUD_COLORS.cyan;
    const activeWeapon=!p.inSlug&&WEAPONS[p.weapon];
    if(activeWeapon&&p.weapon!=='pistol'&&p.ammo<=activeWeapon.ammo*0.2&&Math.floor(G.time*7)%2===0)
      weaponAccent=HUD_COLORS.red;

    const lastLife=G.lives===0;
    const pulse=lastLife?0.35+Math.abs(Math.sin(G.time*6))*0.65:0;

    // World-state effects sit under the information panels.
    if(G.mode==='survival'&&G.survEdgeGlow>0){
      g.save();
      g.globalAlpha=Math.min(0.72,G.survEdgeGlow);
      for(let i=0;i<8;i++){
        const py=42+i*64;
        g.fillStyle=i%2?'#ff8a24':'#ff4b35';
        g.fillRect(0,py,5,36); g.fillRect(VW-5,py,5,36);
        g.fillStyle='rgba(255,118,35,0.25)';
        g.fillRect(5,py+5,5,26); g.fillRect(VW-10,py+5,5,26);
      }
      g.restore();
    }
    if(G.mode==='survival'&&G.survWaveClearT>0){
      const t=Math.max(0,1-G.survWaveClearT);
      g.save(); g.globalAlpha=(1-t)*0.55;
      g.strokeStyle=HUD_COLORS.amber; g.lineWidth=3;
      g.beginPath(); g.arc(VW/2,VH/2,t*500,0,Math.PI*2); g.stroke();
      g.restore();
    }

    drawPlayerStatus(HUD_COLORS.cyan,lastLife,pulse);
    drawWeaponStatus(weaponAccent);
    drawModeChip();
    drawPickupNotice();
    drawComboStatus();
    drawCompanionStatus();
    drawBossStatus();

    if(G.mode==='survival'&&G.survStreak>=3){
      const color=G.survStreak>=20?HUD_COLORS.cyan:G.survStreak>=16?HUD_COLORS.violet:G.survStreak>=12?HUD_COLORS.red:G.survStreak>=8?'#ff9138':HUD_COLORS.amber;
      const label=G.survStreak>=20?'LEGENDARY':G.survStreak>=16?'GODLIKE':G.survStreak>=12?'RAMPAGE':G.survStreak>=8?'UNSTOPPABLE':'KILL STREAK';
      const sy=(G.combo.t>0&&G.combo.n>=2)?86:48;
      const sx=382,sw=196,sh=30;
      compactPanel(sx,sy,sw,sh,color,{cut:4});
      drawMicroLabel('STREAK // '+label,sx+10,sy+12,color);
      pixelText('x'+String(G.survStreak).padStart(2,'0'),sx+sw-10,sy+21,10,HUD_COLORS.white,'right');
      g.fillStyle=color; g.fillRect(sx+10,sy+22,106,3);
    }

    if(G.mode==='survival'&&G.waveBanner>0){
      const alpha=G.waveBanner<0.4?G.waveBanner/0.4:1;
      g.save(); g.globalAlpha=Math.max(0,Math.min(1,alpha));
      const bx=330,by=219,bw=300,bh=94;
      compactPanel(bx,by,bw,bh,G.isBossWave?HUD_COLORS.red:HUD_COLORS.amber,{danger:!!G.isBossWave,cut:6});
      g.fillStyle=G.isBossWave?HUD_COLORS.red:HUD_COLORS.amber;
      g.fillRect(bx-18,by+17,18,2); g.fillRect(bx+bw,by+17,18,2);
      drawMicroLabel(G.isBossWave?'PRIORITY ALERT':'COMBAT PHASE',VW/2,by+20,G.isBossWave?HUD_COLORS.red:HUD_COLORS.amber,'center');
      pixelText('WAVE '+String(G.wave).padStart(2,'0'),VW/2,by+55,23,HUD_COLORS.white,'center');
      pixelText(G.isBossWave?'BOSS WAVE':'GET READY',VW/2,by+75,8,G.isBossWave?HUD_COLORS.red:HUD_COLORS.cyanSoft,'center');
      for(let i=0;i<7;i++){
        g.fillStyle=i<4?(G.isBossWave?HUD_COLORS.red:HUD_COLORS.amber):'rgba(110,130,140,0.25)';
        g.fillRect(bx+100+i*15,by+84,9,3);
      }
      g.restore();
    } else if(G.mode==='survival'&&G.waveBreakT>0&&G.wave>0){
      const bx=365,by=224,bw=230,bh=61;
      pixelPanel(bx,by,bw,bh,HUD_COLORS.cyan,{cut:7});
      drawMicroLabel('NEXT PHASE',VW/2,by+19,HUD_COLORS.cyan,'center');
      pixelText(tr('hud.getReady'),VW/2,by+44,14,HUD_COLORS.white,'center');
    }

    if(G.survChatMsg){
      const isEnemy=G.survChatSide==='enemy';
      const color=isEnemy?HUD_COLORS.red:HUD_COLORS.cyan;
      const x=12,y=96,w=344,h=56;
      compactPanel(x,y,w,h,color,{danger:isEnemy,cut:4});
      g.fillStyle=isEnemy?'#35141b':'#102f42'; g.fillRect(x+9,y+9,38,38);
      g.strokeStyle=color; g.strokeRect(x+9.5,y+9.5,37,37);
      g.fillStyle=isEnemy?'#8f3140':'#2c7d9a';
      g.fillRect(x+17,y+16,22,7); g.fillRect(x+14,y+23,28,14);
      g.fillStyle='#05090f'; g.fillRect(x+18,y+27,4,3); g.fillRect(x+34,y+27,4,3);
      g.fillStyle=color; g.fillRect(x+15,y+40,26,2);
      drawMicroLabel(isEnemy?'HOSTILE COMMS':'ALLY COMMS',x+57,y+14,color);
      pixelText(tr(isEnemy?'dialogue.enemyName':'dialogue.heroName'),x+w-10,y+14,6,HUD_COLORS.amber,'right');
      pixelText(G.survChatMsg,x+57,y+35,7,HUD_COLORS.white,'left');
      g.fillStyle='rgba(122,151,163,0.3)'; g.fillRect(x+57,y+43,w-68,2);
      g.fillStyle=color; g.fillRect(x+57,y+43,Math.round((w-68)*Math.max(0,Math.min(1,G.survChatT/10))),2);
    }

    if(G.bossCardT>0&&G.boss){
      const enter=Math.min(1,(3.2-G.bossCardT)*4);
      const leave=Math.min(1,G.bossCardT*2);
      g.save(); g.globalAlpha=Math.max(0,enter*leave);
      g.fillStyle='rgba(0,0,0,0.83)';
      g.fillRect(0,0,VW,7); g.fillRect(0,VH-7,VW,7);
      for(let x=0;x<VW;x+=32){
        g.fillStyle=(x/32)%2===0?HUD_COLORS.red:'rgba(255,79,94,0.2)';
        g.fillRect(x,5,20,2); g.fillRect(VW-x-20,VH-7,20,2);
      }
      const bx=284,by=169,bw=392,bh=112;
      compactPanel(bx,by,bw,bh,HUD_COLORS.red,{danger:true,cut:7});
      drawMicroLabel('WARNING // PRIORITY THREAT',VW/2,by+21,HUD_COLORS.red,'center');
      pixelText(tr(G.boss.nameKey||'boss.name'),VW/2,by+55,20,HUD_COLORS.white,'center');
      const qi=Math.max(1,Math.min(4,Math.floor((3.2-G.bossCardT)/0.8)+1));
      pixelText(tr('boss.taunt'+qi),VW/2,by+78,7,'#ffd7bd','center');
      g.fillStyle=HUD_COLORS.red; g.fillRect(bx+64,by+90,bw-128,2);
      drawMicroLabel('THREAT LEVEL // EXTREME',VW/2,by+103,HUD_COLORS.red,'center');
      g.restore();
    }

    drawGodMode();

    if(G.hurtFlash>0){
      const strength=Math.min(0.58,G.hurtFlash*0.72);
      g.save();
      const vg=g.createRadialGradient(VW/2,VH/2,VH*0.28,VW/2,VH/2,VH*0.75);
      vg.addColorStop(0,'rgba(180,15,20,0)'); vg.addColorStop(1,'rgba(210,18,24,1)');
      g.globalAlpha=strength; g.fillStyle=vg; g.fillRect(0,0,VW,VH);
      g.globalAlpha=Math.min(0.95,strength*1.8); g.fillStyle=HUD_COLORS.red;
      for(let x=0;x<VW;x+=48){
        if((x/48)%2===0){g.fillRect(x,0,28,4);g.fillRect(VW-x-28,VH-4,28,4);}
      }
      for(let y=24;y<VH;y+=48){
        if((y/48)%2===0){g.fillRect(0,y,4,28);g.fillRect(VW-4,VH-y-28,4,28);}
      }
      g.restore();
    }
  }

  // --- Tutorial overlay (drawMiniTutorial from game.js) ---
  function drawMiniTutorial(){
    if(!G.showTutorial||!G.tutorial) return;
    const t=G.tutorial,m=t.mini;
    const cx=VW/2;
    const stepLabels=[
      {label:'MOVE RIGHT',key1:'→',key2:'D'},
      {label:'MOVE LEFT',key1:'←',key2:'A'},
      {label:'JUMP',key1:'SPACE',key2:''},
      {label:'DOUBLE JUMP',key1:'SPACE',key2:'',sub:'PRESS AGAIN WHILE AIRBORNE'},
      {label:'FIRE',key1:'J',key2:'Z'},
      {label:'DIAGONAL FIRE',key1:'↑',key2:'J',combo:true,sub:'HOLD UP + FIRE'},
      {label:'GRENADE',key1:'L',key2:'X'},
      {label:'SLIDE / DASH',key1:'H',key2:'',sub:'INVINCIBLE WHILE SLIDING'},
      {label:'CYCLE WEAPON',key1:'I',key2:'',sub:'SWITCH COLLECTED WEAPONS'}
    ];

    g.save();
    g.fillStyle='rgba(1,5,9,0.58)'; g.fillRect(0,0,VW,VH);

    if(t.coinMsgT>0&&m.finished){
      const x=286,y=198,w=388,h=142;
      pixelPanel(x,y,w,h,HUD_COLORS.amber,{cut:9});
      drawMicroLabel('FIELD INTEL // RESOURCES',cx,y+24,HUD_COLORS.amber,'center');
      drawCoinIcon(cx-8,y+38);
      pixelText('COINS = EXTRA LIFE',cx,y+83,16,HUD_COLORS.amber,'center');
      pixelText('COLLECT 10 TO EARN A RESERVE',cx,y+110,8,HUD_COLORS.white,'center');
      drawPixelMeter(x+92,y+122,w-184,6,7,10,HUD_COLORS.amber,10);
      g.restore();
      return;
    }

    const x=252,y=174,w=456,h=190;
    pixelPanel(x,y,w,h,HUD_COLORS.amber,{cut:9});
    g.fillStyle=HUD_COLORS.amber; g.fillRect(x+18,y+15,7,7);
    drawMicroLabel('FIELD TRAINING',x+34,y+21,HUD_COLORS.amber);
    drawMicroLabel('LIVE SIMULATION',x+w-18,y+21,HUD_COLORS.green,'right');
    g.fillStyle='rgba(121,150,163,0.26)'; g.fillRect(x+18,y+31,w-36,1);

    if(m.splashT>0){
      const p=1-m.splashT/0.55;
      g.save(); g.globalAlpha=Math.max(0,1-p);
      const r=28+p*78;
      g.strokeStyle=HUD_COLORS.amber; g.lineWidth=3;
      g.strokeRect(cx-r,y+98-r/2,r*2,r);
      g.fillStyle=HUD_COLORS.cyan;
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+p;
        const sx=cx+Math.cos(a)*r,sy=y+98+Math.sin(a)*r*.6;
        g.fillRect(Math.round(sx)-2,Math.round(sy)-2,4,4);
      }
      g.restore();
    }

    if(m.step<stepLabels.length){
      const item=stepLabels[m.step];
      drawMicroLabel('STEP '+String(m.step+1).padStart(2,'0')+' / '+String(stepLabels.length).padStart(2,'0'),cx,y+51,HUD_COLORS.muted,'center');
      pixelText(item.label,cx,y+78,17,HUD_COLORS.white,'center');
      if(item.sub) pixelText(item.sub,cx,y+98,7,HUD_COLORS.cyanSoft,'center');

      const keyY=y+109;
      function drawKeyCap(key,centerX){
        const isSpace=key==='SPACE';
        const img=isSpace?keyKeyboardSpaceImg:keyKeyboardImg;
        const kw=isSpace?96:38,kh=34;
        g.fillStyle='rgba(0,0,0,0.7)'; g.fillRect(centerX-kw/2+3,keyY+4,kw,kh);
        if(img.complete&&img.naturalWidth>0){
          g.drawImage(img,centerX-kw/2,keyY,kw,kh);
        } else {
          g.fillStyle='#e9e7df'; g.fillRect(centerX-kw/2,keyY,kw,kh);
          g.fillStyle='#8a8b87'; g.fillRect(centerX-kw/2,keyY+kh-4,kw,4);
          g.strokeStyle='#222'; g.strokeRect(centerX-kw/2+.5,keyY+.5,kw-1,kh-1);
        }
        pixelText(key,centerX,keyY+22,isSpace?8:11,'#111','center',{shadow:false});
      }
      if(item.combo){
        drawKeyCap(item.key1,cx-48);
        pixelText('+',cx,keyY+22,11,HUD_COLORS.amber,'center');
        drawKeyCap(item.key2,cx+48);
      } else if(item.key2){
        drawKeyCap(item.key1,cx-50);
        drawMicroLabel('OR',cx,keyY+21,HUD_COLORS.muted,'center');
        drawKeyCap(item.key2,cx+50);
      } else {
        drawKeyCap(item.key1,cx);
      }

      const totalW=stepLabels.length*18-8;
      const dotsX=cx-totalW/2;
      for(let i=0;i<stepLabels.length;i++){
        g.fillStyle=i<m.step?HUD_COLORS.green:i===m.step?HUD_COLORS.amber:'rgba(106,130,140,0.27)';
        g.fillRect(Math.round(dotsX+i*18),y+169,10,5);
        if(i===m.step){g.fillStyle='#fff1a6';g.fillRect(Math.round(dotsX+i*18)+2,y+170,6,1);}
      }
    } else {
      drawMicroLabel('TRAINING COMPLETE',cx,y+55,HUD_COLORS.green,'center');
      pixelText('READY FOR DEPLOYMENT',cx,y+94,16,HUD_COLORS.white,'center');
      pixelText('MOVE OUT, SOLDIER',cx,y+124,9,HUD_COLORS.amber,'center');
      g.fillStyle=HUD_COLORS.green; g.fillRect(x+108,y+147,w-216,4);
    }
    g.restore();
  }

  // --- Tank dismount prompt (drawTankDismountPrompt from game.js) ---
  function drawTankDismountPrompt(){
    if(!G.showTankDismount) return;
    const x=335,y=VH-70,w=290,h=52;
    pixelPanel(x,y,w,h,HUD_COLORS.cyan,{cut:6});
    drawMicroLabel('VEHICLE COMMAND',x+14,y+15,HUD_COLORS.cyan);
    pixelText('DISMOUNT',x+14,y+36,10,HUD_COLORS.white,'left');
    function chip(label,cx,cw){
      g.fillStyle='#edece6'; g.fillRect(cx-cw/2,y+12,cw,28);
      g.fillStyle='#888b88'; g.fillRect(cx-cw/2,y+37,cw,3);
      g.strokeStyle='#111820'; g.strokeRect(cx-cw/2+.5,y+12.5,cw-1,27);
      pixelText(label,cx,y+31,label==='JUMP'?7:11,'#111','center',{shadow:false});
    }
    chip('↓',x+174,34);
    pixelText('+',x+204,y+32,9,HUD_COLORS.amber,'center');
    chip('JUMP',x+247,58);
  }

  // --- Help screen ---
  function drawHelpScreen(){
    if(!G.showHelp) return;
    g.fillStyle='rgba(2,6,11,0.93)'; g.fillRect(0,0,VW,VH);
    const ox=44,oy=28,ow=872,oh=484;
    pixelPanel(ox,oy,ow,oh,HUD_COLORS.amber,{cut:11});
    g.fillStyle=HUD_COLORS.amber; g.fillRect(ox+20,oy+18,8,8);
    drawMicroLabel('OPS DATABASE // 01',ox+40,oy+24,HUD_COLORS.amber);
    pixelText('FIELD MANUAL',ox+20,oy+58,21,HUD_COLORS.white,'left');
    drawMicroLabel('RUN & GUN SYSTEM REFERENCE',ox+ow-20,oy+55,HUD_COLORS.cyan,'right');
    g.fillStyle='rgba(122,151,163,0.3)'; g.fillRect(ox+20,oy+70,ow-40,1);

    const cards=[
      {n:'01',title:'MOVE',sub:'WASD / ARROW KEYS',color:HUD_COLORS.cyan},
      {n:'02',title:'COMBAT',sub:'FIRE · GRENADE · DASH',color:HUD_COLORS.amber},
      {n:'03',title:'VEHICLE',sub:'MOUNT HEAVY HARDWARE',color:HUD_COLORS.green},
      {n:'04',title:'SYSTEM',sub:'PAUSE · MAP · LOADOUT',color:HUD_COLORS.violet}
    ];
    for(let i=0;i<cards.length;i++){
      const col=i%2,row=Math.floor(i/2);
      const x=ox+20+col*416,y=oy+84+row*108,w=396,h=92,c=cards[i];
      pixelPanel(x,y,w,h,c.color,{cut:5});
      g.fillStyle=c.color; g.fillRect(x+12,y+12,34,22);
      pixelText(c.n,x+29,y+28,8,HUD_COLORS.ink,'center',{shadow:false});
      drawHelpDiagram(i,x+58,y+23);
      pixelText(c.title,x+164,y+34,11,HUD_COLORS.white,'left');
      drawMicroLabel(c.sub,x+164,y+55,c.color);
      g.fillStyle='rgba(120,149,161,0.25)'; g.fillRect(x+164,y+67,w-180,2);
      g.fillStyle=c.color; g.fillRect(x+164,y+67,70+i*22,2);
    }

    const x=ox+20,y=oy+300,w=ow-40,h=92;
    pixelPanel(x,y,w,h,'#ff934f',{cut:5});
    g.fillStyle='#ff934f'; g.fillRect(x+12,y+12,34,22);
    pixelText('05',x+29,y+28,8,HUD_COLORS.ink,'center',{shadow:false});
    drawHelpDiagram(4,x+62,y+22);
    pixelText('SPIDER-TANK',x+235,y+34,11,HUD_COLORS.white,'left');
    drawMicroLabel('TARGET LIMBS · CONTROL THE BATTLEFIELD',x+235,y+55,'#ffb47e');
    g.fillStyle='rgba(255,147,79,0.32)'; g.fillRect(x+235,y+67,w-255,2);
    g.fillStyle='#ff934f'; g.fillRect(x+235,y+67,238,2);

    g.fillStyle='rgba(122,151,163,0.3)'; g.fillRect(ox+20,oy+410,ow-40,1);
    drawMicroLabel('TIP // REBIND CONTROLS IN SETTINGS',ox+20,oy+444,HUD_COLORS.amber);
    pixelText('ESC / CLICK TO CLOSE',ox+ow-20,oy+447,8,HUD_COLORS.white,'right');
  }

  function drawHelpKey(label,x,y,w){
    const width=w||28;
    g.fillStyle='rgba(0,0,0,0.5)'; g.fillRect(x+2,y+3,width,23);
    g.fillStyle='#e8e9e5'; g.fillRect(x,y,width,22);
    g.fillStyle='#858b8c'; g.fillRect(x,y+19,width,3);
    g.strokeStyle='#101820'; g.strokeRect(x+0.5,y+0.5,width-1,21);
    pixelText(label,x+width/2,y+15,label.length>2?6:8,'#111','center',{shadow:false});
  }

  function drawHelpDiagram(index,x,y){
    if(index===0){
      drawHelpKey('W',x+30,y,26); drawHelpKey('A',x,y+24,26);
      drawHelpKey('S',x+30,y+24,26); drawHelpKey('D',x+60,y+24,26);
    } else if(index===1){
      drawHelpKey('J',x,y+12,28); drawWeaponIconLarge(x+42,y+18,HUD_COLORS.amber,'mg',1.2);
      g.fillStyle='#ffb347'; g.fillRect(x+72,y+22,20,3);
    } else if(index===2){
      g.fillStyle='#52613d'; g.fillRect(x+4,y+18,76,22);
      g.fillStyle='#9aaa62'; g.fillRect(x+18,y+9,39,14);
      g.fillStyle='#202a28'; g.fillRect(x+14,y+36,14,8); g.fillRect(x+56,y+36,14,8);
      g.fillStyle='#d8e2ea'; g.fillRect(x+49,y+12,40,4);
      g.fillStyle=HUD_COLORS.green; g.fillRect(x+7,y+20,3,16);
    } else if(index===4){
      drawHelpKey('J',x,y+12,28);
      g.fillStyle='#ffb347'; g.fillRect(x+34,y+14,12,2);
      g.beginPath(); g.moveTo(x+40,y+8); g.lineTo(x+34,y+14); g.lineTo(x+46,y+14); g.closePath(); g.fill();
      g.fillRect(x+48,y+4,22,2); g.fillRect(x+48,y+24,22,2);
      g.beginPath(); g.moveTo(x+52,y+2); g.lineTo(x+48,y+6); g.lineTo(x+56,y+6); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+66,y+4); g.lineTo(x+70,y); g.lineTo(x+70,y+8); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+52,y+22); g.lineTo(x+48,y+26); g.lineTo(x+56,y+26); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+66,y+24); g.lineTo(x+70,y+20); g.lineTo(x+70,y+28); g.closePath(); g.fill();
      drawHelpKey('L',x+80,y+12,28);
    } else {
      drawHelpKey('ESC',x,y+12,42); drawHelpKey('M',x+48,y+12,28);
    }
  }

  // --- Simple underwater background ---
  function drawBackground(time){
    const grad=g.createLinearGradient(0,0,0,VH);
    grad.addColorStop(0,'#008999'); grad.addColorStop(1,'#001f66');
    g.fillStyle=grad; g.fillRect(0,0,VW,VH);
    // subtle bubbles
    g.globalAlpha=0.12; g.fillStyle='#88ddff';
    for(let i=0;i<18;i++){
      const bx=(i*73+time*12*(0.3+i*0.05))%VW;
      const by=VH-((i*51+time*8*(0.2+i*0.03))%VH);
      const r=2+(i%4);
      g.beginPath(); g.arc(bx,by,r,0,Math.PI*2); g.fill();
    }
    g.globalAlpha=1;
  }

  // --- Main loop ---
  function loop(){
    G.time += 1/60;
    if(G.hurtFlash>0) G.hurtFlash=Math.max(0,G.hurtFlash-1/60*3);
    if(G.bossCardT>0) G.bossCardT=Math.max(0,G.bossCardT-1/60);
    if(G.survChatT>0){G.survChatT-=1/60;if(G.survChatT<=0)G.survChatMsg=null;}
    if(G.tutorial && G.tutorial.mini.splashT > 0) G.tutorial.mini.splashT = Math.max(0, G.tutorial.mini.splashT - 1/60);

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

  // --- Controls ---
  function btn(id,fn){document.getElementById(id).onclick=fn;}
  btn('btnReset',()=>{G=makeG();window.G=G;weaponIdx=0;});
  btn('btnHurt',()=>{G.hurtFlash=1.5;});
  btn('btnKill',()=>{G.lives=Math.max(0,G.lives-1);if(G.lives===0)G.hurtFlash=2;});
  btn('btnLastLife',()=>{G.lives=0;G.hurtFlash=1;});
  btn('btnGodMode',()=>{G.godMode=!G.godMode;});
  btn('btnBoss',()=>{
    if(G.boss){G.boss=null;G.bossTriggered=false;}
    else{G.boss={state:'fight',hp:800,maxHp:1000,nameKey:'boss.name'};G.bossTriggered=true;G.bossCardT=3.2;}
  });
  btn('btnCompanion',()=>{G.companionActive=!G.companionActive;});
  btn('btnChat',()=>{
    if(G.survChatMsg){G.survChatMsg=null;return;}
    G.survChatMsg='You cannot defeat me, hero!';G.survChatT=10;G.survChatSide='enemy';
  });
  btn('btnCombo',()=>{G.combo={t:2.2,n:G.combo.n>=6?1:G.combo.n+2};});
  btn('btnSurvival',()=>{
    G.mode='survival';G.wave=5;G.waveBanner=2.5;G.waveBreakT=0;
    G.survEdgeGlow=0.6;G.survStreak=12;G.survStreakT=3;G.survScorePulse=1;
  });
  btn('btnArcade',()=>{
    G.mode='arcade';G.wave=0;G.waveBanner=0;G.survEdgeGlow=0;
    G.survStreak=0;G.survChatMsg=null;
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
  });
  btn('btnHelp',()=>{
    G.showHelp=!G.showHelp;
    G.showTutorial=false; G.showTankDismount=false;
  });

  // Start
  loop();
})();
