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

  // --- Text helpers (copied from game.js) ---
  function textScale(){ return 1; }
  function text(str, x, y, size, color, align, bold){
    const isBold = bold!==false;
    g.font = (isBold?'bold ':'') + Math.round(size*0.65*textScale()) + 'px "Press Start 2P","LanaPixel","Courier New",monospace';
    g.textAlign = align||'left';
    // Multi-layer shadow for better readability
    g.fillStyle = 'rgba(0,0,0,0.8)';
    g.fillText(str, x+1, y+1);
    g.fillText(str, x+2, y+2);
    g.fillStyle = color||'#fff';
    g.fillText(str, x, y);
  }

  // --- Enhanced HUD Panel with modern retro styling ---
  function hudPanel(x, y, w, h, accent){
    const cut=10;
    g.save();
    
    // Outer glow
    g.shadowColor = accent;
    g.shadowBlur = 8;
    
    g.beginPath();
    g.moveTo(x+cut,y); g.lineTo(x+w-cut,y); g.lineTo(x+w,y+cut);
    g.lineTo(x+w,y+h-cut); g.lineTo(x+w-cut,y+h); g.lineTo(x+cut,y+h);
    g.lineTo(x,y+h-cut); g.lineTo(x,y+cut); g.closePath();
    
    // Multi-layer gradient background
    const bg=g.createLinearGradient(x,y,x,y+h);
    bg.addColorStop(0,'rgba(18,28,45,0.92)');
    bg.addColorStop(0.3,'rgba(12,18,30,0.88)');
    bg.addColorStop(1,'rgba(8,14,24,0.95)');
    g.fillStyle=bg; 
    g.fill();
    
    // Inner bevel highlight
    g.shadowBlur = 0;
    g.strokeStyle='rgba(255,255,255,0.15)';
    g.lineWidth=1;
    g.beginPath();
    g.moveTo(x+cut+2,y+2); g.lineTo(x+w-cut-2,y+2);
    g.lineTo(x+w-2,y+cut+2);
    g.stroke();
    
    // Main accent border
    g.strokeStyle=accent; 
    g.lineWidth=2; 
    g.globalAlpha=0.85; 
    g.stroke();
    
    // Top accent line with glow
    g.globalAlpha=0.6; 
    g.fillStyle=accent; 
    g.fillRect(x+cut+3,y+4,w-cut*2-6,2);
    
    // Corner highlights
    g.globalAlpha=0.9; 
    g.strokeStyle='#ffffff'; 
    g.lineWidth=1.5;
    const c=9;
    g.beginPath();
    g.moveTo(x+4,y+c+4); g.lineTo(x+4,y+4); g.lineTo(x+c+4,y+4);
    g.moveTo(x+w-c-4,y+h-4); g.lineTo(x+w-4,y+h-4); g.lineTo(x+w-4,y+h-c-4);
    g.stroke();
    
    // Scanline effect
    g.globalAlpha=0.06;
    g.fillStyle='#000';
    for(let sy=y+2; sy<y+h-2; sy+=3){
      g.fillRect(x+2,sy,w-4,1);
    }
    
    g.restore();
  }

  // --- Enhanced Segmented Bar with depth and glow ---
  function segmentedBar(x,y,w,h,value,max,color){
    const ratio=max>0?Math.max(0,Math.min(1,value/max)):0;
    const segments=20, gap=2;
    
    // Background with depth
    g.fillStyle='rgba(8,12,20,0.75)';
    g.fillRect(x-2,y-2,w+4,h+4);
    
    // Inner shadow
    g.fillStyle='rgba(0,0,0,0.5)';
    g.fillRect(x,y+h-2,w,2);
    
    for(let i=0;i<segments;i++){
      const sx=x+i*w/segments, sw=w/segments-gap;
      const active=(i+0.5)/segments<=ratio;
      
      if(active){
        // Active segment with gradient
        const segGrad=g.createLinearGradient(sx,y,sx,y+h);
        segGrad.addColorStop(0,color);
        segGrad.addColorStop(0.5,g.adjustColor(color,20));
        segGrad.addColorStop(1,g.adjustColor(color,-15));
        g.fillStyle=segGrad;
      }else{
        g.fillStyle='rgba(60,70,85,0.25)';
      }
      
      // Rounded segment
      g.fillRect(sx+1,y+1,Math.max(0,sw-2),h-2);
      
      if(active && i%3===0){
        g.globalAlpha=0.5;
        g.fillStyle='#fff';
        g.fillRect(sx+2,y+2,Math.max(0,sw-4),h/2-2);
        g.globalAlpha=1;
      }
    }
    
    // Top shine
    g.globalAlpha=0.35;
    g.fillStyle='#fff';
    g.fillRect(x,y+1,w,2);
    g.globalAlpha=1;
  }
  
  // Helper to adjust color brightness
  CanvasRenderingContext2D.prototype.adjustColor = function(hex, percent){
    const num = parseInt(hex.replace('#',''),16);
    const r = Math.max(0,Math.min(255,(num>>16)+percent));
    const g = Math.max(0,Math.min(255,((num>>8)&0x00FF)+percent));
    const b = Math.max(0,Math.min(255,(num&0x0000FF)+percent));
    return '#'+(r<<16|g<<8|b).toString(16).padStart(6,'0');
  };

  // --- Enhanced HUD Rail Section with modern styling ---
  function drawHudRailSection(x,y,w,h,accent){
    g.save();
    
    // Background with gradient
    const railGrad=g.createLinearGradient(x,y,x+w,y);
    railGrad.addColorStop(0,'rgba(5,10,18,0.95)');
    railGrad.addColorStop(0.5,'rgba(8,15,28,0.92)');
    railGrad.addColorStop(1,'rgba(5,10,18,0.95)');
    g.fillStyle=railGrad;
    g.fillRect(x,y,w,h);
    
    // Accent bar with glow
    g.shadowColor=accent;
    g.shadowBlur=6;
    g.fillStyle=accent;
    g.fillRect(x,y,7,h);
    g.shadowBlur=0;
    
    // Glow highlight on accent
    g.globalAlpha=0.5;
    g.fillStyle='#fff';
    g.fillRect(x+2,y,3,h*0.3);
    g.globalAlpha=1;
    
    // Top accent line
    g.fillStyle=accent;
    g.fillRect(x+7,y+2,w-7,2);
    
    // Bottom glow line
    g.globalAlpha=0.4;
    g.fillStyle='#00eaff';
    g.fillRect(x+7,y+h-2,w-7,2);
    g.globalAlpha=1;
    
    // Top shine
    g.globalAlpha=0.25;
    g.fillStyle='#fff';
    g.fillRect(x+7,y+1,w-7,1);
    g.globalAlpha=1;
    
    g.restore();
  }

  // --- Enhanced Pixel Heart with glow and depth ---
  function drawPixelHeart(x,y,filled){
    g.save(); 
    g.translate(Math.round(x),Math.round(y));
    
    if(filled){
      // Glow effect for filled hearts
      g.shadowColor='#ff4d58';
      g.shadowBlur=6;
      
      // Main heart shape with gradient
      const heartGrad=g.createLinearGradient(0,0,0,16);
      heartGrad.addColorStop(0,'#ff6b7a');
      heartGrad.addColorStop(0.5,'#ff4d58');
      heartGrad.addColorStop(1,'#e03a4a');
      g.fillStyle=heartGrad;
      
      g.fillRect(2,0,4,2); 
      g.fillRect(10,0,4,2);
      g.fillRect(0,2,16,6); 
      g.fillRect(2,8,12,3);
      g.fillRect(4,11,8,3); 
      g.fillRect(6,14,4,2);
      
      // Highlight
      g.shadowBlur=0;
      g.fillStyle='#ff9a9f';
      g.fillRect(3,3,4,3);
      
      // Sparkle
      g.globalAlpha=0.6+Math.sin(G.time*8)*0.4;
      g.fillStyle='#fff';
      g.fillRect(5,4,2,2);
      g.globalAlpha=1;
    }else{
      // Empty heart with subtle border
      g.fillStyle='rgba(80,90,105,0.3)';
      g.fillRect(2,0,4,2); 
      g.fillRect(10,0,4,2);
      g.fillRect(0,2,16,6); 
      g.fillRect(2,8,12,3);
      g.fillRect(4,11,8,3); 
      g.fillRect(6,14,4,2);
      
      // Inner shadow
      g.fillStyle='rgba(0,0,0,0.3)';
      g.fillRect(3,5,10,6);
    }
    
    g.restore();
  }

  // --- Enhanced Score Icon with crystal effect ---
  function drawScoreIcon(x,y){
    g.save(); 
    g.translate(Math.round(x),Math.round(y));
    
    // Glow effect
    g.shadowColor='#31a6ff';
    g.shadowBlur=4;
    
    // Base crystal shape
    const crystalGrad=g.createLinearGradient(0,0,16,16);
    crystalGrad.addColorStop(0,'#15588a');
    crystalGrad.addColorStop(0.5,'#31a6ff');
    crystalGrad.addColorStop(1,'#0d4a7a');
    g.fillStyle=crystalGrad;
    
    g.fillRect(2,0,12,16); 
    g.fillRect(0,3,16,10);
    
    // Inner shine
    g.shadowBlur=0;
    g.fillStyle='#31a6ff'; 
    g.fillRect(3,2,10,12); 
    g.fillRect(2,5,12,6);
    
    // Crystal facets with sparkle
    g.fillStyle='#9ee8ff'; 
    g.fillRect(4,3,3,5); 
    g.fillRect(9,6,3,4);
    
    // Shadow facet
    g.fillStyle='#0b355a'; 
    g.fillRect(10,10,3,3);
    
    // Animated sparkle
    if(Math.sin(G.time*6)>0.5){
      g.globalAlpha=0.7;
      g.fillStyle='#fff';
      g.fillRect(6,4,2,2);
      g.globalAlpha=1;
    }
    
    g.restore();
  }

  // --- Enhanced Weapon Icon with metallic effect ---
  function drawWeaponIcon(x,y,color,type){
    g.save(); 
    g.translate(Math.round(x),Math.round(y));
    
    // Metallic base with gradient
    const metalGrad=g.createLinearGradient(0,0,20,16);
    metalGrad.addColorStop(0,'#c8d4dc');
    metalGrad.addColorStop(0.3,'#d8e1e8');
    metalGrad.addColorStop(0.7,'#b0bcc4');
    metalGrad.addColorStop(1,'#d8e1e8');
    g.fillStyle=metalGrad;
    
    if(type==='rocket'){
      g.fillRect(0,4,19,5);
      // Energy glow
      g.shadowColor=color;
      g.shadowBlur=4;
      g.fillStyle=color;
      g.fillRect(15,2,6,9);
      g.shadowBlur=0;
      // Detail
      g.fillStyle='#59636d';
      g.fillRect(4,9,5,4);
      // Highlight
      g.globalAlpha=0.5;
      g.fillStyle='#fff';
      g.fillRect(2,5,8,2);
      g.globalAlpha=1;
    }
    else if(type==='spread'){
      g.fillRect(0,4,14,5);
      g.shadowColor=color;
      g.shadowBlur=3;
      g.fillStyle=color;
      g.fillRect(12,1,8,2);
      g.fillRect(12,5,10,2);
      g.fillRect(12,9,8,2);
      g.shadowBlur=0;
      g.fillStyle='#59636d';
      g.fillRect(5,9,5,4);
      g.globalAlpha=0.4;
      g.fillStyle='#fff';
      g.fillRect(2,5,6,2);
      g.globalAlpha=1;
    }
    else if(type==='flame'){
      g.fillRect(0,4,16,5);
      g.fillStyle='#59636d';
      g.fillRect(4,9,5,4);
      // Flame effect with glow
      g.shadowColor=color;
      g.shadowBlur=5;
      g.fillStyle=color;
      g.fillRect(16,3,5,7);
      g.fillRect(21,5,3,3);
      g.shadowBlur=0;
      // Flicker
      if(Math.sin(G.time*10)>0.3){
        g.globalAlpha=0.6;
        g.fillStyle='#ffcc66';
        g.fillRect(22,4,2,2);
        g.globalAlpha=1;
      }
    }
    else if(type==='mg'){
      g.fillRect(0,3,20,5);
      g.shadowColor=color;
      g.shadowBlur=3;
      g.fillStyle=color;
      g.fillRect(15,1,9,3);
      g.shadowBlur=0;
      g.fillStyle='#59636d';
      g.fillRect(5,8,5,5);
      g.fillRect(12,8,3,3);
      g.globalAlpha=0.35;
      g.fillStyle='#fff';
      g.fillRect(2,4,10,2);
      g.globalAlpha=1;
    }
    else if(type==='grenades'){
      g.fillRect(7,0,6,3);
      g.fillRect(11,2,5,2);
      g.shadowColor=color;
      g.shadowBlur=4;
      g.fillStyle=color;
      g.fillRect(3,4,13,11);
      g.fillRect(5,2,9,15);
      g.shadowBlur=0;
      g.fillStyle='rgba(255,255,255,0.35)';
      g.fillRect(6,5,3,7);
      // Pin highlight
      g.fillStyle='#ffd700';
      g.fillRect(8,1,3,2);
    }
    else if(type==='homing'){
      g.fillRect(0,4,19,5);
      g.shadowColor=color;
      g.shadowBlur=4;
      g.fillStyle=color;
      g.fillRect(15,2,6,9);
      // Radar dish
      g.fillRect(18,0,5,4);
      g.shadowBlur=0;
      g.fillStyle='#59636d';
      g.fillRect(4,9,5,4);
      // Radar blink
      if(Math.sin(G.time*8)>0.6){
        g.globalAlpha=0.7;
        g.fillStyle='#00ff88';
        g.fillRect(19,1,3,2);
        g.globalAlpha=1;
      }
    }
    else{
      // Default pistol
      g.fillRect(4,3,14,5);
      g.shadowColor=color;
      g.shadowBlur=3;
      g.fillStyle=color;
      g.fillRect(15,2,8,3);
      g.shadowBlur=0;
      g.fillStyle='#59636d';
      g.fillRect(7,8,5,5);
      g.globalAlpha=0.4;
      g.fillStyle='#fff';
      g.fillRect(5,4,8,2);
      g.globalAlpha=1;
    }
    
    g.restore();
  }

  // --- Enhanced Grenade Icon with metallic and glow ---
  function drawGrenadeIcon(x,y,color){
    g.save(); 
    g.translate(Math.round(x),Math.round(y));
    
    // Pin with metallic look
    const pinGrad=g.createLinearGradient(7,0,13,5);
    pinGrad.addColorStop(0,'#d6dde3');
    pinGrad.addColorStop(0.5,'#e8eef3');
    pinGrad.addColorStop(1,'#b8c2cc');
    g.fillStyle=pinGrad;
    g.fillRect(7,0,6,3); 
    g.fillRect(11,2,5,2);
    
    // Body with glow
    g.shadowColor=color;
    g.shadowBlur=4;
    g.fillStyle=color; 
    g.fillRect(3,4,13,11); 
    g.fillRect(5,2,9,15);
    g.shadowBlur=0;
    
    // Highlight stripe
    g.fillStyle='rgba(255,255,255,0.45)'; 
    g.fillRect(6,5,3,7);
    
    // Pin golden highlight
    g.fillStyle='#ffd700';
    g.fillRect(8,1,4,1);
    
    g.restore();
  }

  // --- Enhanced Coin Icon with shine animation ---
  function drawCoinIcon(x,y){
    g.save(); 
    g.translate(Math.round(x),Math.round(y));
    
    // Outer rim
    g.fillStyle='#8a5a12'; 
    g.fillRect(0,0,14,14); 
    g.fillRect(1,-1,12,16); 
    g.fillRect(-1,1,16,12);
    
    // Main coin body with gradient
    const coinGrad=g.createLinearGradient(0,0,14,14);
    coinGrad.addColorStop(0,'#d7a719');
    coinGrad.addColorStop(0.5,'#ffd700');
    coinGrad.addColorStop(1,'#b88a08');
    g.fillStyle=coinGrad;
    g.fillRect(2,2,10,10); 
    g.fillRect(3,1,8,12); 
    g.fillRect(1,3,12,8);
    
    // Inner shine
    g.fillStyle='#ffd700'; 
    g.fillRect(4,4,6,6);
    
    // Animated sparkle
    const shinePhase=Math.sin(G.time*5+G.time*0.3);
    if(shinePhase>0.3){
      const alpha=(shinePhase-0.3)*0.8;
      g.globalAlpha=alpha;
      g.fillStyle='#ffe98a'; 
      g.fillRect(5,3,3,8); 
      g.fillRect(3,5,8,3);
      g.globalAlpha=1;
    }else{
      g.fillStyle='#ffe98a'; 
      g.fillRect(5,3,3,8); 
      g.fillRect(3,5,8,3);
    }
    
    // Edge highlight
    g.globalAlpha=0.5;
    g.fillStyle='#fff';
    g.fillRect(3,2,2,1);
    g.globalAlpha=1;
    
    g.restore();
  }

  function drawPixelLock(x,y,size,color,highlight){
    g.save(); g.translate(Math.round(x-size/2),Math.round(y-size/2));
    g.fillStyle=highlight; g.fillRect(6,0,size-12,7); g.fillRect(0,7,size,5);
    g.fillStyle=color; g.fillRect(4,4,size-8,7); g.fillRect(0,7,size,size-7);
    g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(0,7,size,2);
    g.fillStyle=highlight; g.fillRect(size/2-3,11,6,6); g.fillRect(size/2-6,14,12,5);
    g.restore();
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
    const p = G.player;
    let weaponAccent = p.inSlug ? '#9aff8a' :
      p.weapon==='spread' ? '#68efff' :
      p.weapon==='rocket' ? '#ff6845' :
      p.weapon==='flame' ? '#ff9a38' :
      p.weapon==='mg' ? '#ffe76a' : '#7ad0ff';
    const activeWeapon = !p.inSlug && WEAPONS[p.weapon];
    if(activeWeapon && p.weapon!=='pistol' && p.ammo <= activeWeapon.ammo * 0.2 && Math.floor(G.time*7)%2===0)
      weaponAccent = '#ff4d58';

    const right = VW-18;
    const railX = VW-206;
    const lastLife = G.lives===0;
    const pulse = lastLife ? 0.4+Math.abs(Math.sin(G.time*6))*0.6 : 0;

    // Enhanced HUD panel with modern retro styling
    g.save();
    
    // Background panel with gradient and glow
    const hudGrad=g.createLinearGradient(railX,0,railX+206,0);
    hudGrad.addColorStop(0,'rgba(8,15,28,0.95)');
    hudGrad.addColorStop(0.3,'rgba(12,22,38,0.92)');
    hudGrad.addColorStop(1,'rgba(8,15,28,0.95)');
    
    g.fillStyle=hudGrad;
    g.fillRect(railX,0,206,126);
    
    // Last life warning with pulsing glow
    if(lastLife){
      g.shadowColor='rgba(255,60,45,0.8)';
      g.shadowBlur=10+pulse*8;
      g.fillStyle='rgba(255,40,28,'+(0.15+pulse*0.15).toFixed(3)+')';
      g.fillRect(railX,0,206,126);
      g.shadowBlur=0;
    }
    
    // Left accent bar with metallic shine
    const accentGrad=g.createLinearGradient(railX,0,railX+9,0);
    accentGrad.addColorStop(0,'#b88a08');
    accentGrad.addColorStop(0.5,'#ffd700');
    accentGrad.addColorStop(1,'#d7a719');
    g.fillStyle=accentGrad;
    g.fillRect(railX,0,9,126);
    
    // Animated shine on accent bar
    if(Math.sin(G.time*4)>0.5){
      g.globalAlpha=0.4+Math.sin(G.time*4)*0.2;
      g.fillStyle='#fff';
      g.fillRect(railX+2,8,5,18);
      g.globalAlpha=1;
    }
    
    // Weapon type indicator line with glow
    g.shadowColor=weaponAccent;
    g.shadowBlur=4;
    g.fillStyle=weaponAccent;
    g.fillRect(railX+9,28,197,3);
    g.shadowBlur=0;
    
    // Top highlight line
    g.globalAlpha=0.25;
    g.fillStyle='#fff';
    g.fillRect(railX+9,0,197,1);
    g.globalAlpha=1;

    drawScoreIcon(railX+17,8);
    text(String(G.score).padStart(7,'0'), right,22,13,'#ffe28a','right',true);

    drawWeaponIcon(railX+17,35,weaponAccent,p.inSlug?'rocket':p.weapon);
    if(p.inSlug){
      text(tr('vehicle.weapon'),railX+48,46,10,weaponAccent,false,true);
      text(String(p.inSlug.hp)+'/'+String(p.inSlug.maxHp),right,46,11,'#9aff8a','right',true);
    } else {
      const weapon=WEAPONS[p.weapon];
      const ammo=p.weapon==='pistol'?'∞':String(Math.max(0,p.ammo));
      text(tr(weapon.nameKey),railX+48,46,10,weaponAccent,false,true);
      text(ammo,right,46,13,'#ffffff','right',true);
    }

    const secondaryColor = p.jetpackT>0?'#ffb347':p.homingMissiles>0?'#68efff':'#9aff8a';
    drawGrenadeIcon(railX+19,61,secondaryColor);
    const secondaryCount = p.inSlug?p.inSlug.hp:p.jetpackT>0?Math.ceil(p.jetpackT):(p.homingMissiles>0?p.homingMissiles:p.grenades);
    text(p.jetpackT>0?'J':p.homingMissiles>0?'T':'G',railX+48,75,10,secondaryColor,false,true);
    text(String(Math.max(0,secondaryCount)),railX+73,75,12,'#ffffff','right',true);

    const heartCount=Math.max(0,Math.min(5,G.lives));
    for(let i=0;i<heartCount;i++){
      if(lastLife&&i===0) g.globalAlpha=0.38+Math.abs(Math.sin(G.time*7))*0.62;
      drawPixelHeart(right-18-i*22,61,true);
      g.globalAlpha=1;
    }

    // Enhanced coin progress bar
    const coinProgress=Math.max(0,Math.min(1,G.coins/G.COINS_PER_LIFE));
    const barX=railX+17,barY=86,barW=96,barH=13;
    
    // Bar background with depth
    g.fillStyle='rgba(30,25,15,0.85)';
    g.fillRect(barX-2,barY-2,barW+4,barH+4);
    
    // Inner shadow
    g.fillStyle='rgba(0,0,0,0.4)';
    g.fillRect(barX,barY+barH-2,barW,2);
    
    // Main bar with gradient
    const barGrad=g.createLinearGradient(barX,barY,barX,barY+barH);
    barGrad.addColorStop(0,'#d7a719');
    barGrad.addColorStop(0.5,'#ffd700');
    barGrad.addColorStop(1,'#b88a08');
    g.fillStyle=barGrad;
    g.fillRect(barX,barY,barW,barH);
    
    // Progress fill with glow
    g.shadowColor='#ffd700';
    g.shadowBlur=3;
    g.fillStyle='#ffd700';
    g.fillRect(barX,barY,Math.round(barW*coinProgress),barH);
    g.shadowBlur=0;
    
    // Top shine
    g.globalAlpha=0.35;
    g.fillStyle='#fff';
    g.fillRect(barX,barY,barW,2);
    g.globalAlpha=1;
    
    // Coin counter text
    const coinStr=G.coins+'/'+G.COINS_PER_LIFE;
    text(coinStr,barX+barW+7,barY+11,9,'#ffd700','left',true);
    drawPixelHeart(barX+barW+7+Math.ceil(g.measureText(coinStr).width)+6,barY-2,true);

    drawCoinIcon(railX+19,110);
    text(tr('hud.coinsTotal'),railX+38,121,8,'#9a8a55','left',false);
    text(String(G.globalCoins).padStart(6,'0'),right,121,10,'#ffd700','right',true);

    if(lastLife){
      g.strokeStyle='rgba(255,60,45,'+pulse.toFixed(3)+')';
      g.lineWidth=3;
      g.shadowColor='rgba(255,60,45,'+(pulse*0.8).toFixed(3)+')';
      g.shadowBlur=8;
      g.strokeRect(railX+1.5,1.5,203,123);
      g.shadowBlur=0;
    }
    g.restore();

    if(G.companionActive){
      const compX=12,compY=VH-44,compW=156,compH=26;
      g.fillStyle='rgba(14,8,26,0.72)'; g.fillRect(compX,compY,compW,compH);
      g.strokeStyle='#c26cff'; g.strokeRect(compX+0.5,compY+0.5,compW-1,compH-1);
      g.fillStyle='#23262e'; g.fillRect(compX+6,compY+5,18,16);
      g.fillStyle='#2a2e38'; g.fillRect(compX+8,compY+2,10,6);
      g.fillStyle='#7cff6a'; g.fillRect(compX+11,compY+10,3,3); g.fillRect(compX+16,compY+10,3,3);
      text('MARQUIS',compX+30,compY+12,8,'#e6d2ff','left');
      const remain=Math.ceil(30+Math.sin(G.time)*10);
      text(String(remain),compX+118,compY+12,8,'#ffffff','right');
      const prog=remain/60;
      g.fillStyle='rgba(40,20,70,0.85)'; g.fillRect(compX+30,compY+17,104,5);
      g.fillStyle='#c26cff'; g.fillRect(compX+30,compY+17,Math.round(104*prog),5);
      g.fillStyle='rgba(255,255,255,0.25)'; g.fillRect(compX+30,compY+17,104,1);
    }

    if(G.pickups.length>0){
      const pickup=G.pickups[0];
      const isWeapon=!!WEAPONS[pickup.type];
      const color=pickup.type==='homing'?'#68efff':pickup.type==='grenades'?'#9aff8a':'#ffe76a';
      drawHudRailSection(VW-206,139,206,38,color);
      if(isWeapon) drawWeaponIcon(VW-196,150,color,pickup.type);
      else drawGrenadeIcon(VW-194,148,color);
      const label=isWeapon?tr(WEAPONS[pickup.type].nameKey):(pickup.type==='homing'?tr('hud.guided',{count:10}):pickup.type==='jetpack'?tr('pickup.jetpack'):tr('hud.grenade',{count:6}));
      text('> '+label,VW-165,163,10,color);
      if(isWeapon) text(tr(WEAPONS[p.weapon].nameKey),VW-26,163,9,'#aeb8c2','right');
    }

    if(G.combo.t>0&&G.combo.n>=2){
      const comboY=G.pickups.length>0?183:139;
      drawHudRailSection(VW-206,comboY,206,25,'#68efff');
      text(tr('hud.chain',{count:G.combo.n}),VW-188,comboY+17,11,'#bcefff');
      segmentedBar(VW-93,comboY+9,84,5,G.combo.t,2.2,'#58dfff');
    }

    if(G.boss&&G.boss.state!=='enter'){
      const bw=540,bx=(VW-bw)/2;
      hudPanel(bx-7,VH-33,bw+14,26,'#ff4d45');
      text(tr(G.boss.nameKey||'boss.name'),bx+2,VH-14,10,'#ff9a7f');
      segmentedBar(bx+145,VH-23,bw-153,7,G.boss.hp,G.boss.maxHp,G.boss.hp<G.boss.maxHp*0.35?'#ff2f58':'#f05a3f');
    }

    if(G.mode==='survival'){
      if(G.survEdgeGlow>0){
        g.save(); g.globalAlpha=G.survEdgeGlow;
        const edgeW=22;
        const grad=g.createLinearGradient(0,0,edgeW,0);
        grad.addColorStop(0,'#ff4400'); grad.addColorStop(1,'transparent');
        g.fillStyle=grad; g.fillRect(0,0,edgeW,VH);
        const grad2=g.createLinearGradient(VW,0,VW-edgeW,0);
        grad2.addColorStop(0,'#ff4400'); grad2.addColorStop(1,'transparent');
        g.fillStyle=grad2; g.fillRect(VW-edgeW,0,edgeW,VH);
        g.restore();
      }
      if(G.survWaveClearT>0){
        const t=1-G.survWaveClearT;
        g.save(); g.globalAlpha=(1-t)*0.6;
        g.strokeStyle='#ff0'; g.lineWidth=3*(1-t);
        g.beginPath(); g.arc(VW/2,VH/2,t*520,0,Math.PI*2); g.stroke();
        g.globalAlpha=(1-t)*0.3; g.fillStyle='#ff8800'; g.fill(); g.restore();
      }
      if(G.survStreak>=3){
        const a=Math.min(1,G.survStreakT/1.5);
        g.save(); g.globalAlpha=a;
        const sc=G.survStreak>=20?'#0ff':G.survStreak>=16?'#f0f':G.survStreak>=12?'#f44':G.survStreak>=8?'#f80':'#ff0';
        const sl=G.survStreak>=20?'LEGENDARY':G.survStreak>=16?'GODLIKE':G.survStreak>=12?'RAMPAGE':G.survStreak>=8?'UNSTOPPABLE':'KILL STREAK';
        text(sl+' x'+G.survStreak,VW/2,94,16,sc,'center'); g.restore();
      }
      const pAmt=G.survScorePulse>0?G.survScorePulse*2.5:0;
      g.save(); drawScoreIcon(VW/2-110,6);
      text(String(G.score).padStart(7,'0'),VW/2,36,30,pAmt>0?'#fff':'#ffe28a','center'); g.restore();
      if(G.wave>0) text(tr('hud.wave',{number:G.wave}),VW/2,60,18,'#ffae42','center');
      {const cp=Math.max(0,Math.min(1,G.coins/G.COINS_PER_LIFE));
       g.save(); g.globalAlpha=0.7;
       const sx=VW/2-40,sy=70,sw=80,sh=9;
       g.fillStyle='rgba(40,35,20,0.6)'; g.fillRect(sx,sy,sw,sh);
       g.fillStyle='#d7a719'; g.fillRect(sx,sy,sw,sh);
       g.fillStyle='#ffd700'; g.fillRect(sx,sy,Math.round(sw*cp),sh);
       g.fillStyle='rgba(255,255,255,0.25)'; g.fillRect(sx,sy,sw,1);
       g.globalAlpha=0.9; text(G.coins+'/'+G.COINS_PER_LIFE,sx+sw+6,sy+8,8,'#ffd700','left'); g.restore();}
      if(G.waveBanner>0){
        const a=G.waveBanner>0.4?1:G.waveBanner/0.4;
        const sc=G.waveBanner>1.8?1+(G.waveBanner-1.8)*4:1;
        g.save(); g.globalAlpha=a;
        text(tr('hud.wave',{number:G.wave}),VW/2,VH/2-70,Math.round(46*Math.min(sc,1.3)),G.isBossWave?'#ff4444':'#ffae42','center');
        if(G.isBossWave) text(tr('hud.bossWave'),VW/2,VH/2-32,Math.round(24*Math.min(sc,1.2)),'#ff2222','center');
        g.restore();
      } else if(G.waveBreakT>0&&G.wave>0){
        text(tr('hud.getReady'),VW/2,VH/2-60,24,'#fff','center');
      }
    }

    if(G.survChatMsg){
      g.save();
      const isE=G.survChatSide==='enemy';
      const ac=isE?'#ff5c50':'#68efff';
      const age=10-G.survChatT;
      const fi=Math.min(1,age*3);
      const fo=G.survChatT<1.5?G.survChatT/1.5:1;
      g.globalAlpha=Math.max(0,Math.min(1,fi*fo));
      const bx=0,by=0,bw=320,bh=50;
      g.fillStyle='rgba(2,7,16,0.88)'; g.fillRect(bx,by,bw,bh);
      g.fillStyle=ac; g.fillRect(bx,by,5,bh);
      g.strokeStyle='rgba(130,220,240,0.58)'; g.lineWidth=2; g.strokeRect(bx+0.5,by+0.5,bw-1,bh-1);
      const px=bx+9,py=by+5,pw=40,ph=40;
      g.fillStyle=isE?'rgba(80,20,20,0.95)':'rgba(20,20,80,0.95)'; g.fillRect(px,py,pw,ph);
      g.globalCompositeOperation='lighter'; g.globalAlpha=0.16;
      g.fillStyle='#00eaff'; g.fillRect(px,py,2,ph);
      g.fillStyle='#ff3158'; g.fillRect(px+pw-3,py,2,ph);
      g.globalCompositeOperation='source-over';
      g.globalAlpha=0.20; g.fillStyle='#07121c';
      for(let sy=py+2;sy<py+ph;sy+=4) g.fillRect(px,sy,pw,1);
      g.restore();
      const nk=isE?'dialogue.enemyName':'dialogue.heroName';
      g.font='bold '+Math.round(7*0.65)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
      g.textAlign='left'; g.fillStyle='#fff0a8'; g.fillText(tr(nk),bx+56,by+16);
      g.font='bold '+Math.round(10*0.65)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
      g.fillStyle='rgba(0,0,0,0.9)'; g.fillText(G.survChatMsg,bx+58,by+36);
      g.fillStyle='#ffffff'; g.fillText(G.survChatMsg,bx+56,by+34);
    }

    if(G.bossCardT>0&&G.boss){
      const a=Math.min(1,(3.2-G.bossCardT)*3);
      const l=Math.min(1,G.bossCardT*2);
      g.save(); g.globalAlpha=a*l;
      text(tr('boss.warning'),VW/2,76,11,'#ff8a72','center');
      text(tr(G.boss.nameKey||'boss.name'),VW/2,101,24,'#ffffff','center');
      const qi=Math.min(3,Math.floor((3.2-G.bossCardT)/0.8)+1);
      text(tr('boss.taunt'+qi),VW/2,142,11,'#ffe4bd','center');
      g.restore();
      g.save(); g.globalAlpha=a*0.82; g.fillStyle='#000';
      g.fillRect(0,0,VW,15); g.fillRect(0,VH-15,VW,15); g.restore();
    }

    if(G.hurtFlash>0){
      g.save(); g.globalAlpha=Math.min(0.45,G.hurtFlash*0.8);
      const vg=g.createRadialGradient(VW/2,VH/2,VH*0.3,VW/2,VH/2,VH*0.75);
      vg.addColorStop(0,'rgba(180,20,10,0)'); vg.addColorStop(1,'rgba(180,20,10,1)');
      g.fillStyle=vg; g.fillRect(0,0,VW,VH); g.restore();
    }

    if(G.godMode){
      g.fillStyle='rgba(100,255,140,0.12)'; g.fillRect(VW-76,VH-28,62,16);
      text(tr('hud.god'),VW-45,VH-15,11,'#9aff8a','center');
    }
  }

  // --- Tutorial overlay (drawMiniTutorial from game.js) ---
  function drawMiniTutorial(){
    if(!G.showTutorial) return;
    const t = G.tutorial;
    if(!t) return;
    const m = t.mini;
    const cx = VW/2, cy = VH/2;
    const L = '→ MOVE RIGHT';
    const moveL = '← MOVE LEFT';
    const jumpL = '⬆  JUMP';
    const djL = 'DOUBLE JUMP';
    const fireL = 'FIRE';
    const diagL = 'DIAGONAL FIRE';
    const nadeL = 'GRENADE';
    const slideL = 'SLIDE / DASH';
    const cycleL = 'CYCLE WEAPON';
    const stepLabels = [
      { label: L,     key1: '→', key2: 'D' },
      { label: moveL, key1: '←', key2: 'A' },
      { label: jumpL, key1: 'SPACE', key2: '' },
      { label: djL,   key1: 'SPACE', key2: '', sub: 'AGAIN MID-AIR' },
      { label: fireL, key1: 'J', key2: 'Z' },
      { label: diagL, key1: '↑', key2: 'J', combo: true, sub: 'HOLD UP + DIRECTION' },
      { label: nadeL, key1: 'L', key2: 'X' },
      { label: slideL, key1: 'H', key2: '', sub: 'INVINCIBLE DURING SLIDE' },
      { label: cycleL, key1: 'I', key2: '', sub: 'SWITCHES COLLECTED WEAPONS' },
    ];

    // Coin message overlay (only after mini tutorial)
    if(t.coinMsgT > 0 && m.finished){
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.78)';
      g.fillRect(cx-180, cy-50, 360, 100);
      g.strokeStyle = '#ffd700'; g.lineWidth = 2;
      g.strokeRect(cx-180, cy-50, 360, 100);
      text('COINS = EXTRA LIFE', cx, cy-16, 18, '#ffd700', 'center');
      text('Collect 10 coins per life', cx, cy+22, 12, '#ffffff', 'center');
      g.restore();
      return;
    }

    g.save();

    // Splash burst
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
      const flash = Math.sin(G.time*8) > 0;

      // Step title
      g.font = 'bold '+Math.round(24*0.65)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
      g.textAlign = 'center';
      g.fillStyle = 'rgba(0,0,0,0.85)';
      g.fillText(s.label, cx+3, cy-35); g.fillText(s.label, cx+2, cy-36);
      g.fillStyle = '#ffcc00';
      g.fillText(s.label, cx, cy-38);

      if(s.sub){
        g.font = 'bold '+Math.round(14*0.65)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
        g.textAlign = 'center';
        g.fillStyle = 'rgba(0,0,0,0.85)';
        g.fillText(s.sub, cx+3, cy-17); g.fillText(s.sub, cx+2, cy-18);
        g.fillStyle = '#aef4ff';
        g.fillText(s.sub, cx, cy-20);
      }

      // Key button with keyboard key image
      const btnY = cy+4;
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
          g.fillStyle = flash ? '#ffe45f' : '#ddaa22';
          g.fillRect(xOff-imgW/2+cx, btnY, imgW, imgH);
        }
        g.fillStyle = '#1a1408';
        g.fillText(key, xOff+cx, btnY+22);
      };
      if(s.combo){
        drawKey(s.key1, -44, s.key1==='SPACE');
        g.font = 'bold '+Math.round(15*0.65)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
        g.fillStyle = '#ffffff'; g.fillText('+', cx, btnY+15);
        drawKey(s.key2, 44, false);
      } else if(s.key2){
        drawKey(s.key1, -34, s.key1==='SPACE');
        g.font = 'bold '+Math.round(12*0.65)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
        g.fillStyle = '#ffffff'; g.fillText('OR', cx, btnY+15);
        drawKey(s.key2, 34, false);
      } else {
        drawKey(s.key1, 0, s.key1==='SPACE');
      }

      // Progress dots
      const dotY = cy+48;
      for(let i = 0; i < stepLabels.length; i++){
        g.fillStyle = i < m.step ? '#44ff44' : (i === m.step ? '#ffcc00' : '#555');
        g.beginPath();
        g.arc(cx-52+i*26, dotY, 4, 0, Math.PI*2);
        g.fill();
      }
    } else {
      // Completion screen
      g.font = 'bold '+Math.round(26*0.65)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
      g.textAlign = 'center';
      g.fillStyle = 'rgba(0,0,0,0.85)';
      g.fillText('★  NOW EXPLORE!  ★', cx+3, cy-5); g.fillText('★  NOW EXPLORE!  ★', cx+2, cy-6);
      g.fillStyle = '#ffcc00'; g.fillText('★  NOW EXPLORE!  ★', cx, cy-8);
      g.font = 'bold '+Math.round(17*0.65)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
      g.fillStyle = '#ffffff'; g.fillText('→  MOVE FORWARD  →', cx, cy+26);
    }
    g.restore();
  }

  // --- Tank dismount prompt (drawTankDismountPrompt from game.js) ---
  function drawTankDismountPrompt(){
    if(!G.showTankDismount) return;
    const cx = VW/2, y = VH-44;
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.72)';
    g.fillRect(cx-140, y, 280, 32);
    g.strokeStyle = '#68efff'; g.lineWidth = 2;
    g.strokeRect(cx-140, y, 280, 32);
    text('GET OUT:', cx-96, y+20, 10, '#aef4ff', 'center');
    const chip = function(key, x, w){
      g.fillStyle = '#ffe45f'; g.fillRect(x, y+7, w, 18);
      g.fillStyle = '#1a1408';
      g.font = 'bold '+Math.round(9)+'px "Press Start 2P","LanaPixel","Courier New",monospace';
      g.textAlign = 'center';
      g.fillText(key, x+w/2, y+20);
    };
    chip('↓', cx-22, 22);
    text('+', cx+8, y+20, 10, '#ffffff', 'center');
    chip('JUMP', cx+34, 44);
    g.restore();
  }

  // --- Help screen (drawHelp from game.js) ---
  function drawHelpScreen(){
    if(!G.showHelp) return;
    g.fillStyle = 'rgba(3,7,14,0.82)'; g.fillRect(0, 0, VW, VH);
    text('FIELD MANUAL', VW/2, 56, 34, '#ffe28a', 'center');
    const rows = [
      ['01', 'MOVE', '#dce8ee'],
      ['02', 'COMBAT', '#ffffff'],
      ['03', 'VEHICLE', '#9aff8a'],
      ['04', 'SYSTEM', '#aeb8c2'],
      ['05', 'SPIDER-TANK', '#ffb347'],
    ];
    for(let i = 0; i < rows.length; i++){
      const y = 115+i*72;
      g.fillStyle = 'rgba(255,255,255,0.045)'; g.fillRect(130, y-27, 700, 52);
      g.fillStyle = rows[i][2]; g.fillRect(130, y-27, 3, 52);
      text(rows[i][0], 151, y+5, 12, '#ffb347');
      drawHelpDiagram(i, 185, y-25);
      text(rows[i][1], 290, y+5, 11, rows[i][2]);
    }
    text('Tip: Rebind controls in Settings (ESC)', VW/2, 462, 13, '#ffe28a', 'center');
    text('Press ESC or click to close', VW/2, 515, 15, '#ffffff', 'center');
  }

  function drawHelpKey(label, x, y, w){
    const width = w || 28;
    g.fillStyle = '#202936'; g.fillRect(x, y, width, 22);
    g.fillStyle = '#526070'; g.fillRect(x, y, width, 2);
    g.strokeStyle = '#93a3b5'; g.strokeRect(x+0.5, y+0.5, width-1, 21);
    text(label, x+width/2, y+15, 9, '#ffffff', 'center');
  }

  function drawHelpDiagram(index, x, y){
    if(index===0){
      drawHelpKey('W', x+30, y, 26); drawHelpKey('A', x, y+24, 26);
      drawHelpKey('S', x+30, y+24, 26); drawHelpKey('D', x+60, y+24, 26);
    } else if(index===1){
      drawHelpKey('J', x, y+12, 28); drawWeaponIcon(x+38, y+16, '#ffe76a', 'mg');
      g.fillStyle = '#ffb347'; g.fillRect(x+66, y+20, 18, 2);
    } else if(index===2){
      g.fillStyle = '#657447'; g.fillRect(x+4, y+18, 72, 22);
      g.fillStyle = '#9aaa62'; g.fillRect(x+18, y+9, 39, 14);
      g.fillStyle = '#28312b'; g.fillRect(x+14, y+36, 14, 8); g.fillRect(x+54, y+36, 14, 8);
      g.fillStyle = '#d8e2ea'; g.fillRect(x+49, y+12, 36, 4);
    } else if(index===4){
      drawHelpKey('J', x, y+12, 28);
      g.fillStyle = '#ffb347'; g.fillRect(x+34, y+14, 12, 2);
      g.beginPath(); g.moveTo(x+40, y+8); g.lineTo(x+34, y+14); g.lineTo(x+46, y+14); g.closePath(); g.fill();
      g.fillStyle = '#ffb347'; g.fillRect(x+48, y+4, 22, 2);
      g.fillRect(x+48, y+24, 22, 2);
      g.beginPath(); g.moveTo(x+52, y+2); g.lineTo(x+48, y+6); g.lineTo(x+56, y+6); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+66, y+4); g.lineTo(x+70, y); g.lineTo(x+70, y+8); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+52, y+22); g.lineTo(x+48, y+26); g.lineTo(x+56, y+26); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x+66, y+24); g.lineTo(x+70, y+20); g.lineTo(x+70, y+28); g.closePath(); g.fill();
      drawHelpKey('L', x+80, y+12, 28);
    } else {
      drawHelpKey('ESC', x, y+12, 42); drawHelpKey('M', x+48, y+12, 28);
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
