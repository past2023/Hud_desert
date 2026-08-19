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

  // --- Hand-built pixel icon set ---
  function drawWeaponIcon(x,y,color,type){
    g.save(); g.translate(Math.round(x),Math.round(y));
    const ink='#11130f',metal='#ded5b4',shade='#666858',hi='#fff3cc';
    g.fillStyle=ink;
    if(type==='rocket'){
      g.fillRect(0,4,30,10); g.fillRect(5,14,8,5); g.fillRect(23,1,7,16);
      g.fillStyle=metal; g.fillRect(2,6,23,5); g.fillStyle=shade; g.fillRect(4,11,18,2);
      g.fillStyle=color; g.fillRect(24,3,5,12); g.fillRect(27,1,3,4);
      g.fillStyle=hi; g.fillRect(4,6,8,2); g.fillStyle=shade; g.fillRect(7,13,5,5);
    } else if(type==='spread'){
      g.fillRect(0,5,22,9); g.fillRect(8,13,8,6); g.fillRect(18,1,13,4); g.fillRect(18,7,14,4); g.fillRect(18,13,13,4);
      g.fillStyle=metal; g.fillRect(2,7,18,4); g.fillStyle=shade; g.fillRect(10,12,6,6);
      g.fillStyle=color; g.fillRect(19,2,11,2); g.fillRect(20,8,11,2); g.fillRect(19,14,11,2);
      g.fillStyle=hi; g.fillRect(4,7,6,1);
    } else if(type==='flame'){
      g.fillRect(0,5,25,9); g.fillRect(7,13,8,6); g.fillRect(22,3,7,13); g.fillRect(29,6,3,7);
      g.fillStyle=metal; g.fillRect(2,7,20,4); g.fillStyle=shade; g.fillRect(8,12,6,6);
      g.fillStyle=color; g.fillRect(23,5,5,9); g.fillRect(29,7,3,5);
      g.fillStyle='#ffe08a'; g.fillRect(29,8,4,3); g.fillStyle=hi; g.fillRect(4,7,7,1);
    } else if(type==='mg'){
      g.fillRect(0,4,32,9); g.fillRect(7,12,8,7); g.fillRect(17,12,5,4); g.fillRect(24,1,7,5);
      g.fillStyle=metal; g.fillRect(2,6,26,4); g.fillStyle=shade; g.fillRect(8,11,7,7); g.fillRect(18,11,4,4);
      g.fillStyle=color; g.fillRect(24,2,6,3); g.fillRect(27,6,5,4);
      g.fillStyle=hi; g.fillRect(4,6,9,1);
    } else if(type==='grenades'){
      drawGrenadeIcon(6,0,color); g.restore(); return;
    } else if(type==='homing'){
      g.fillRect(0,5,29,9); g.fillRect(6,13,8,6); g.fillRect(22,1,8,16); g.fillRect(27,0,5,5);
      g.fillStyle=metal; g.fillRect(2,7,23,4); g.fillStyle=shade; g.fillRect(7,12,6,6);
      g.fillStyle=color; g.fillRect(23,3,5,12); g.fillRect(27,1,4,4);
      g.fillStyle=hi; g.fillRect(4,7,8,1);
    } else {
      g.fillRect(1,4,27,9); g.fillRect(10,12,9,8); g.fillRect(23,2,7,6);
      g.fillStyle=metal; g.fillRect(3,6,23,4); g.fillStyle=shade; g.fillRect(11,11,7,8);
      g.fillStyle=color; g.fillRect(23,3,6,5); g.fillStyle=hi; g.fillRect(5,6,8,1);
    }
    g.restore();
  }

  function drawGrenadeIcon(x,y,color){
    g.save(); g.translate(Math.round(x),Math.round(y));
    const ink='#11130f';
    g.fillStyle=ink;
    g.fillRect(6,0,8,4); g.fillRect(11,2,7,3); g.fillRect(3,5,14,14); g.fillRect(5,3,10,18); g.fillRect(7,19,6,2);
    g.fillStyle='#d9cfaa'; g.fillRect(7,1,6,3); g.fillRect(12,3,5,2);
    g.fillStyle=color; g.fillRect(5,6,10,12); g.fillRect(7,4,6,16);
    g.fillStyle='rgba(255,255,255,0.28)'; g.fillRect(6,7,3,4);
    g.fillStyle='rgba(20,22,17,0.38)';
    g.fillRect(10,6,2,12); g.fillRect(5,10,10,2); g.fillRect(5,15,10,2);
    g.restore();
  }

  function drawCoinIcon(x,y){
    g.save(); g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#3b2a12'; g.fillRect(4,0,10,2); g.fillRect(2,2,14,2); g.fillRect(0,4,18,10); g.fillRect(2,14,14,2); g.fillRect(4,16,10,2);
    g.fillStyle='#c88424'; g.fillRect(4,2,10,14); g.fillRect(2,4,14,10);
    g.fillStyle='#ffcf55'; g.fillRect(5,3,8,12); g.fillRect(3,5,12,8);
    g.fillStyle='#fff0a0'; g.fillRect(5,4,3,7);
    g.fillStyle='#9c5c1e'; g.fillRect(9,5,3,2); g.fillRect(8,7,2,5); g.fillRect(9,11,4,2);
    g.restore();
  }

  function drawScoreBadge(x,y){
    g.save(); g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#191a14';
    g.fillRect(8,0,6,22); g.fillRect(0,8,22,6); g.fillRect(3,3,16,16);
    g.fillStyle='#ffcf60'; g.fillRect(8,3,6,16); g.fillRect(3,8,16,6);
    g.fillStyle='#fff0ac'; g.fillRect(9,5,3,7); g.fillRect(5,9,7,3);
    g.fillStyle='#a45c27'; g.fillRect(9,9,4,4);
    g.restore();
  }

  function drawDroneIcon(x,y,color){
    g.save(); g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#151713'; g.fillRect(6,4,20,16); g.fillRect(0,8,32,8); g.fillRect(3,2,5,5); g.fillRect(24,2,5,5);
    g.fillStyle='#666b5a'; g.fillRect(8,6,16,12); g.fillRect(2,10,5,4); g.fillRect(25,10,5,4);
    g.fillStyle=color; g.fillRect(11,10,4,4); g.fillRect(19,10,4,4); g.fillRect(13,17,8,2);
    g.fillStyle='#e9e0bd'; g.fillRect(12,7,10,2);
    g.restore();
  }

  function drawTankIcon(x,y,scale,color){
    g.save(); g.translate(Math.round(x),Math.round(y)); g.scale(scale||1,scale||1);
    const ink='#171913';
    g.fillStyle=ink; g.fillRect(0,15,42,14); g.fillRect(7,7,25,11); g.fillRect(20,3,10,5); g.fillRect(29,8,28,5);
    g.fillStyle='#505a37'; g.fillRect(3,16,36,10); g.fillRect(9,9,21,8);
    g.fillStyle=color||'#a3af5c'; g.fillRect(11,8,17,5); g.fillRect(28,9,27,3); g.fillRect(4,17,4,7);
    g.fillStyle='#24271f'; g.fillRect(4,25,10,7); g.fillRect(16,25,10,7); g.fillRect(28,25,10,7);
    g.fillStyle='#8d8d72'; g.fillRect(6,27,6,3); g.fillRect(18,27,6,3); g.fillRect(30,27,6,3);
    g.restore();
  }

  function drawRadioPortrait(x,y,isEnemy,color){
    g.save(); g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#151610'; g.fillRect(0,0,40,40);
    g.fillStyle=isEnemy?'#5a2922':'#344b38'; g.fillRect(3,3,34,34);
    g.fillStyle=isEnemy?'#ad6046':'#ba8259'; g.fillRect(9,14,22,18); g.fillRect(13,31,14,5);
    g.fillStyle=isEnemy?'#48211e':'#58613b'; g.fillRect(6,8,28,10); g.fillRect(10,5,20,7);
    g.fillStyle=color; g.fillRect(7,14,26,4);
    g.fillStyle='#171712'; g.fillRect(12,21,5,4); g.fillRect(24,21,5,4); g.fillRect(17,29,8,3);
    g.fillStyle='#f2bd7b'; g.fillRect(13,20,2,2); g.fillRect(25,20,2,2);
    g.fillStyle=color; g.fillRect(3,35,34,3);
    g.restore();
  }

  // --- Desert field-kit HUD primitives ---
  const HUD_COLORS = {
    ink: '#171712',
    panel: '#23261d',
    panelHi: '#34392a',
    cyan: '#58d6bd',
    cyanSoft: '#c8f0d8',
    amber: '#ffcb63',
    red: '#ff5b52',
    green: '#a5d66f',
    violet: '#d79adf',
    white: '#fff3d1',
    muted: '#a5a184'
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
    const cut=opts.cut===undefined?8:opts.cut;
    g.save();
    const baseAlpha=g.globalAlpha;
    cutPanelPath(x+5,y+5,w,h,cut);
    g.fillStyle='rgba(10,9,6,0.6)'; g.fill();
    cutPanelPath(x,y,w,h,cut);
    g.fillStyle=opts.danger?'rgba(48,22,19,0.96)':'rgba(32,35,27,0.96)'; g.fill();
    g.strokeStyle=opts.danger?'#c94f43':'rgba(186,178,140,0.78)'; g.lineWidth=2; g.stroke();
    g.globalAlpha=baseAlpha;
    g.fillStyle=opts.danger?'rgba(255,91,82,0.12)':'rgba(255,243,209,0.06)';
    g.fillRect(x+6,y+8,w-12,8);
    g.fillStyle=accent; g.fillRect(x+cut,y,Math.min(96,w-cut*2),4);
    g.fillRect(x+w-Math.min(72,w/3)-cut,y+h-4,Math.min(72,w/3),4);
    for(let i=0;i<4;i++){
      g.fillStyle=i%2===0?accent:'rgba(255,243,209,0.16)';
      g.fillRect(x+w-cut-42+i*10,y+5,7,3);
    }
    g.fillStyle='rgba(255,243,209,0.54)';
    g.fillRect(x+8,y+8,3,3); g.fillRect(x+w-11,y+h-11,3,3);
    g.strokeStyle='rgba(255,243,209,0.1)'; g.lineWidth=1;
    g.strokeRect(x+7.5,y+7.5,w-15,h-15);
    g.restore();
  }

  function compactPanel(x,y,w,h,accent,opts){
    opts=opts||{};
    const cut=opts.cut||6;
    function platePath(px,py){
      g.beginPath();
      g.moveTo(px+cut,py); g.lineTo(px+w,py); g.lineTo(px+w,py+h-cut);
      g.lineTo(px+w-cut,py+h); g.lineTo(px,py+h); g.lineTo(px,py+cut); g.closePath();
    }
    g.save();
    platePath(x+4,y+4); g.fillStyle='rgba(11,9,5,0.58)'; g.fill();
    platePath(x,y);
    g.fillStyle=opts.danger?'rgba(49,21,18,0.95)':'rgba(29,32,24,0.95)'; g.fill();
    g.strokeStyle=opts.danger?'#da554a':'rgba(176,169,132,0.78)'; g.lineWidth=1; g.stroke();
    g.fillStyle=accent; g.fillRect(x+cut,y,Math.min(64,w-cut),3);
    g.fillRect(x,y+cut,3,Math.max(4,h-cut-5));
    g.fillRect(x+w-50,y+h-3,44,3);
    g.fillStyle='rgba(255,243,209,0.08)'; g.fillRect(x+6,y+7,w-12,7);
    g.fillStyle='rgba(255,243,209,0.52)';
    g.fillRect(x+7,y+7,2,2); g.fillRect(x+w-9,y+h-9,2,2);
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
    g.fillStyle='rgba(12,11,7,0.78)'; g.fillRect(x-2,y-2,w+4,h+4);
    g.fillStyle='rgba(158,151,117,0.2)'; g.fillRect(x,y,w,h);
    const cell=(w+gap)/count;
    for(let i=0;i<count;i++){
      const cw=Math.max(1,Math.floor(cell-gap));
      const active=(i+0.25)/count<=ratio;
      g.fillStyle=active?color:'rgba(112,108,84,0.24)';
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
    g.save(); g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#171812'; g.fillRect(0,0,48,48);
    g.fillStyle=danger?'#4a2420':'#434b32'; g.fillRect(3,3,42,42);
    g.fillStyle='#22271c'; g.fillRect(6,8,36,15);
    g.fillStyle=danger?'#d47559':'#c98c5c'; g.fillRect(10,19,28,18); g.fillRect(14,36,20,5);
    g.fillStyle='#6d7545'; g.fillRect(8,10,32,11); g.fillRect(12,6,25,7);
    g.fillStyle='#9ba65d'; g.fillRect(12,8,20,4); g.fillRect(8,17,32,5);
    g.fillStyle='#211b16'; g.fillRect(14,25,6,4); g.fillRect(29,25,6,4); g.fillRect(21,33,8,3);
    g.fillStyle='#f2c385'; g.fillRect(15,24,3,2); g.fillRect(30,24,3,2); g.fillRect(12,21,5,2);
    g.fillStyle=danger?HUD_COLORS.red:accent; g.fillRect(5,39,38,5);
    g.fillStyle='#171712'; g.fillRect(18,39,12,5);
    pixelText('P1',24,43,6,HUD_COLORS.white,'center',{shadow:false});
    g.fillStyle='rgba(255,243,209,0.58)'; g.fillRect(4,4,2,2); g.fillRect(42,42,2,2);
    g.restore();
  }

  function drawLifePip(x,y,active,danger){
    g.save(); g.translate(Math.round(x),Math.round(y));
    const outline=active?'#361513':'rgba(35,34,27,0.82)';
    const fill=active?(danger?HUD_COLORS.red:'#f35b52'):'rgba(112,105,83,0.24)';
    g.fillStyle=outline;
    g.fillRect(3,0,5,2); g.fillRect(11,0,5,2);
    g.fillRect(1,2,17,7); g.fillRect(3,9,13,3); g.fillRect(6,12,7,3); g.fillRect(8,15,3,2);
    g.fillStyle=fill;
    g.fillRect(4,2,4,2); g.fillRect(11,2,4,2); g.fillRect(3,4,13,5);
    g.fillRect(5,9,9,3); g.fillRect(7,12,5,3); g.fillRect(9,15,1,1);
    if(active){
      g.fillStyle='#ffaaa0'; g.fillRect(4,4,4,3);
      g.fillStyle='#ad302f'; g.fillRect(12,8,3,3); g.fillRect(9,12,3,2);
    }
    g.restore();
  }

  function drawPlayerStatus(accent,lastLife,pulse){
    const x=14,y=14,w=250,h=76;
    compactPanel(x,y,w,h,lastLife?HUD_COLORS.red:accent,{danger:lastLife,cut:7});
    drawMarineBadge(x+10,y+14,lastLife?HUD_COLORS.red:accent,lastLife);
    drawMicroLabel('P1 // JUAN P',x+70,y+17,lastLife?HUD_COLORS.red:HUD_COLORS.amber);
    g.fillStyle=lastLife?HUD_COLORS.red:HUD_COLORS.green; g.fillRect(x+w-54,y+11,5,5);
    drawMicroLabel(lastLife?'LAST HEART':'READY',x+w-10,y+17,lastLife?HUD_COLORS.red:HUD_COLORS.green,'right');

    if(lastLife){
      g.save(); g.globalAlpha=0.42+pulse*0.58;
      drawLifePip(x+72,y+27,true,true); g.restore();
      pixelText('ONE HIT LEFT',x+98,y+41,7,HUD_COLORS.red,'left');
    } else {
      for(let i=0;i<5;i++) drawLifePip(x+70+i*21,y+27,i<Math.max(0,Math.min(5,G.lives)),false);
    }

    g.fillStyle='rgba(202,191,146,0.22)'; g.fillRect(x+68,y+49,w-78,1);
    g.save(); g.translate(x+70,y+54); g.scale(.72,.72); drawCoinIcon(0,0); g.restore();
    drawMicroLabel('EXTRA LIFE',x+89,y+60,HUD_COLORS.amber);
    drawPixelMeter(x+89,y+65,82,5,G.coins,G.COINS_PER_LIFE,HUD_COLORS.amber,10);
    pixelText(G.coins+'/'+G.COINS_PER_LIFE,x+w-11,y+70,7,HUD_COLORS.amber,'right',{shadow:false});
  }

  function drawScoreStatus(){
    const x=354,y=12,w=252,h=48;
    compactPanel(x,y,w,h,HUD_COLORS.amber,{cut:7});
    drawScoreBadge(x+11,y+13);
    drawMicroLabel('RUN SCORE',x+43,y+15,HUD_COLORS.amber);
    pixelText(String(G.score).padStart(7,'0'),x+43,y+36,15,HUD_COLORS.white,'left');
    g.fillStyle='rgba(202,191,146,0.22)'; g.fillRect(x+166,y+9,1,h-17);
    drawMicroLabel('COIN BANK',x+w-10,y+15,HUD_COLORS.muted,'right');
    pixelText(String(G.globalCoins).padStart(6,'0'),x+w-10,y+35,9,HUD_COLORS.amber,'right');
  }

  function drawWeaponStatus(weaponAccent){
    const p=G.player;
    const x=676,y=14,w=270,h=76;
    const weapon=p.inSlug?null:WEAPONS[p.weapon];
    const ammo=p.inSlug?p.inSlug.hp:(p.weapon==='pistol'?'∞':Math.max(0,p.ammo));
    const ammoMax=p.inSlug?p.inSlug.maxHp:(weapon?weapon.ammo:1);
    const danger=!p.inSlug&&p.weapon!=='pistol'&&Number(ammo)<=ammoMax*0.2;
    compactPanel(x,y,w,h,danger?HUD_COLORS.red:weaponAccent,{danger:danger,cut:7});

    g.fillStyle='#151711'; g.fillRect(x+10,y+14,54,43);
    g.fillStyle='#454936'; g.fillRect(x+13,y+17,48,37);
    g.fillStyle=weaponAccent; g.fillRect(x+13,y+17,4,37);
    drawWeaponIconLarge(x+19,y+28,weaponAccent,p.inSlug?'rocket':p.weapon,1.32);
    drawMicroLabel('LOADOUT // '+String(weaponList.indexOf(p.weapon)+1).padStart(2,'0'),x+74,y+17,weaponAccent);
    pixelText(p.inSlug?tr('vehicle.weapon'):tr(weapon.nameKey),x+74,y+36,9,HUD_COLORS.white,'left');
    drawMicroLabel(p.inSlug?'ARMOR':'AMMO',x+w-11,y+17,danger?HUD_COLORS.red:HUD_COLORS.muted,'right');
    pixelText(String(ammo),x+w-10,y+39,18,danger?HUD_COLORS.red:HUD_COLORS.white,'right');
    drawPixelMeter(x+74,y+46,w-85,6,p.weapon==='pistol'?1:Number(ammo),p.weapon==='pistol'?1:ammoMax,danger?HUD_COLORS.red:weaponAccent,12);

    const secondaryColor=p.jetpackT>0?'#ffae50':p.homingMissiles>0?HUD_COLORS.cyan:HUD_COLORS.green;
    const secondaryCount=p.inSlug?p.inSlug.hp:p.jetpackT>0?Math.ceil(p.jetpackT):(p.homingMissiles>0?p.homingMissiles:p.grenades);
    g.save(); g.translate(x+76,y+56); g.scale(.62,.62); drawGrenadeIcon(0,0,secondaryColor); g.restore();
    drawMicroLabel(p.jetpackT>0?'JETPACK':p.homingMissiles>0?'HOMING':'GRENADE',x+93,y+67,secondaryColor);
    pixelText('x'+String(Math.max(0,secondaryCount)).padStart(2,'0'),x+w-11,y+68,8,secondaryColor,'right');
  }

  function drawModeChip(){
    if(G.mode!=='survival') return;
    const x=407,y=68,w=146,h=27;
    compactPanel(x,y,w,h,HUD_COLORS.amber,{cut:5});
    drawMicroLabel('SURVIVAL',x+10,y+17,HUD_COLORS.amber);
    pixelText('W'+String(G.wave||0).padStart(2,'0'),x+w-9,y+19,9,HUD_COLORS.white,'right');
  }

  function drawPickupNotice(){
    if(!G.pickups.length) return;
    const pickup=G.pickups[0];
    const isWeapon=!!WEAPONS[pickup.type];
    const color=pickup.type==='homing'?HUD_COLORS.cyan:pickup.type==='grenades'?HUD_COLORS.green:HUD_COLORS.amber;
    const x=726,y=102,w=220,h=46;
    compactPanel(x,y,w,h,color,{cut:6});
    g.fillStyle=color; g.fillRect(x+9,y+9,32,28);
    g.fillStyle='#24261d'; g.fillRect(x+12,y+12,26,22);
    if(isWeapon) drawWeaponIconLarge(x+13,y+16,color,pickup.type,.72);
    else {g.save();g.translate(x+18,y+13);g.scale(.72,.72);drawGrenadeIcon(0,0,color);g.restore();}
    drawMicroLabel('LOOT FOUND',x+49,y+14,color);
    const label=isWeapon?tr(WEAPONS[pickup.type].nameKey):(pickup.type==='homing'?tr('hud.guided',{count:10}):pickup.type==='jetpack'?tr('pickup.jetpack'):tr('hud.grenade',{count:6}));
    pixelText(label,x+49,y+31,8,HUD_COLORS.white,'left');
    pixelText('TAKE »',x+w-10,y+31,7,color,'right');
    if(isWeapon) drawMicroLabel('REPLACE '+tr(WEAPONS[G.player.weapon].nameKey),x+49,y+41,HUD_COLORS.muted);
  }

  function drawComboStatus(){
    if(!(G.combo.t>0&&G.combo.n>=2)) return;
    const y=G.mode==='survival'?101:68;
    const x=390,w=180,h=29;
    const color=G.combo.n>=8?HUD_COLORS.amber:HUD_COLORS.cyan;
    compactPanel(x,y,w,h,color,{cut:5});
    drawMicroLabel('HIT CHAIN',x+10,y+12,color);
    pixelText(String(G.combo.n).padStart(2,'0')+'x',x+w-10,y+20,10,HUD_COLORS.white,'right');
    drawPixelMeter(x+10,y+20,104,4,G.combo.t,2.2,color,10);
  }

  function drawCompanionStatus(){
    if(!G.companionActive) return;
    const x=14,y=G.boss?VH-96:VH-52,w=210,h=38;
    compactPanel(x,y,w,h,HUD_COLORS.violet,{cut:6});
    drawDroneIcon(x+8,y+8,HUD_COLORS.violet);
    drawMicroLabel('SUPPORT UNIT',x+48,y+13,HUD_COLORS.violet);
    pixelText('MARQUIS',x+48,y+27,8,HUD_COLORS.white,'left');
    const remain=Math.ceil(30+Math.sin(G.time)*10);
    pixelText(String(remain)+'s',x+w-9,y+27,7,HUD_COLORS.violet,'right');
    drawPixelMeter(x+48,y+31,w-58,3,remain,60,HUD_COLORS.violet,10);
  }

  function drawBossStatus(){
    if(!(G.boss&&G.boss.state!=='enter')) return;
    const x=180,y=VH-53,w=600,h=37;
    const ratio=G.boss.maxHp?G.boss.hp/G.boss.maxHp:0;
    const color=ratio<0.35?'#ff3f4f':'#ff6554';
    compactPanel(x,y,w,h,color,{danger:true,cut:7});
    for(let i=0;i<5;i++){
      g.fillStyle=i%2===0?color:'#2a1714';
      g.fillRect(x+10+i*8,y+8,6,5);
    }
    drawMicroLabel('TARGET',x+58,y+13,color);
    pixelText(tr(G.boss.nameKey||'boss.name'),x+111,y+15,8,HUD_COLORS.white,'left');
    pixelText(Math.ceil(ratio*100)+'%',x+w-11,y+15,7,color,'right');
    drawPixelMeter(x+11,y+24,w-22,6,G.boss.hp,G.boss.maxHp,color,30);
  }

  function drawGodMode(){
    if(!G.godMode) return;
    const x=VW-158,y=G.boss?VH-86:VH-40,w=144,h=25;
    compactPanel(x,y,w,h,HUD_COLORS.green,{cut:5});
    g.fillStyle=HUD_COLORS.green; g.fillRect(x+8,y+8,8,8);
    g.fillStyle='#25301e'; g.fillRect(x+11,y+9,2,6); g.fillRect(x+9,y+11,6,2);
    pixelText('GOD MODE',x+w-9,y+17,7,HUD_COLORS.green,'right');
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
      p.weapon==='rocket'?'#ff7052':
      p.weapon==='flame'?'#ff9f43':
      p.weapon==='mg'?HUD_COLORS.amber:
      p.weapon==='homing'?HUD_COLORS.violet:HUD_COLORS.amber;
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

    drawPlayerStatus(HUD_COLORS.green,lastLife,pulse);
    drawScoreStatus();
    drawWeaponStatus(weaponAccent);
    drawModeChip();
    drawPickupNotice();
    drawComboStatus();
    drawCompanionStatus();
    drawBossStatus();

    if(G.mode==='survival'&&G.survStreak>=3){
      const color=G.survStreak>=20?HUD_COLORS.cyan:G.survStreak>=16?HUD_COLORS.violet:G.survStreak>=12?HUD_COLORS.red:G.survStreak>=8?'#ff9138':HUD_COLORS.amber;
      const label=G.survStreak>=20?'LEGENDARY':G.survStreak>=16?'GODLIKE':G.survStreak>=12?'RAMPAGE':G.survStreak>=8?'UNSTOPPABLE':'KILL STREAK';
      const sy=(G.combo.t>0&&G.combo.n>=2)?136:101;
      const sx=385,sw=190,sh=29;
      compactPanel(sx,sy,sw,sh,color,{cut:5});
      drawMicroLabel(label,sx+10,sy+12,color);
      pixelText('x'+String(G.survStreak).padStart(2,'0'),sx+sw-10,sy+20,10,HUD_COLORS.white,'right');
      g.fillStyle=color; g.fillRect(sx+10,sy+21,102,4);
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
      const x=14,y=104,w=342,h=58;
      compactPanel(x,y,w,h,color,{danger:isEnemy,cut:7});
      drawRadioPortrait(x+9,y+9,isEnemy,color);
      drawMicroLabel(isEnemy?'ENEMY RADIO':'ALLY RADIO',x+58,y+15,color);
      pixelText(tr(isEnemy?'dialogue.enemyName':'dialogue.heroName'),x+w-10,y+15,6,HUD_COLORS.amber,'right');
      pixelText(G.survChatMsg,x+58,y+37,7,HUD_COLORS.white,'left');
      g.fillStyle='rgba(202,191,146,0.25)'; g.fillRect(x+58,y+47,w-69,3);
      g.fillStyle=color; g.fillRect(x+58,y+47,Math.round((w-69)*Math.max(0,Math.min(1,G.survChatT/10))),3);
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
    const x=330,y=VH-72,w=300,h=54;
    compactPanel(x,y,w,h,HUD_COLORS.green,{cut:7});
    drawTankIcon(x+10,y+10,.78,HUD_COLORS.green);
    drawMicroLabel('VEHICLE',x+63,y+16,HUD_COLORS.green);
    pixelText('DISMOUNT',x+63,y+36,9,HUD_COLORS.white,'left');
    function chip(label,cx,cw){
      g.fillStyle='#171712'; g.fillRect(cx-cw/2+3,y+13,cw,29);
      g.fillStyle='#eee4c8'; g.fillRect(cx-cw/2,y+10,cw,29);
      g.fillStyle='#8b866f'; g.fillRect(cx-cw/2,y+36,cw,3);
      g.strokeStyle='#29291f'; g.strokeRect(cx-cw/2+.5,y+10.5,cw-1,28);
      pixelText(label,cx,y+29,label==='JUMP'?7:11,'#171712','center',{shadow:false});
    }
    chip('↓',x+196,34);
    pixelText('+',x+223,y+31,9,HUD_COLORS.amber,'center');
    chip('JUMP',x+266,56);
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
      drawTankIcon(x+3,y+8,1.35,HUD_COLORS.green);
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
