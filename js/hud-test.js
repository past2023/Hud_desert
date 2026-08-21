/* =============================================================================
   DESERT RUN & GUN — HUD SYSTEM (test harness build)
   -----------------------------------------------------------------------------
   Pure-canvas, resolution-locked (960x540) pixel-art HUD.

   Contents
     1.  Canvas + math helpers
     2.  Palette
     3.  Pixel-map sprite system (cached, palette-swappable)
     4.  Procedural outlined weapon icons
     5.  HUD chrome (panels, bars, chips, odometer)
     6.  i18n
     7.  Game state (G) + animation state (A)
     8.  HUD modules  (vitals / score / armory / companion / boss / survival ...)
     9.  Overlays (tutorial, dismount, field manual)
    10.  Desert parallax background
    11.  Update + render loop
    12.  Test-harness controls
   ========================================================================== */
(function(){
  'use strict';

  /* ---------------------------------------------------------------- 1. base */
  const canvas = document.getElementById('c');
  const g = canvas.getContext('2d', { alpha:false });
  const VW = 960, VH = 540;
  g.imageSmoothingEnabled = false;

  const FONT = '"Press Start 2P","LanaPixel","Courier New",monospace';

  const keyKeyboardImg = new Image();
  keyKeyboardImg.src = 'assets/ui/key_keyboard01.png';
  const keyKeyboardSpaceImg = new Image();
  keyKeyboardSpaceImg.src = 'assets/ui/key_keyboard01_space.png';

  const clamp = (v,a,b)=> v<a?a:(v>b?b:v);
  const lerp  = (a,b,t)=> a+(b-a)*t;
  const damp  = (a,b,rate,dt)=> lerp(a,b,1-Math.exp(-rate*dt));
  const easeOutCubic = t=> 1-Math.pow(1-t,3);
  const easeOutBack  = t=>{ const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); };
  const easeOutElastic = t=>{ if(t<=0)return 0; if(t>=1)return 1; const p=0.36; return Math.pow(2,-10*t)*Math.sin((t-p/4)*(2*Math.PI)/p)+1; };
  const R = (x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); };

  /* ------------------------------------------------------------- 2. palette */
  const C = {
    ink:'#04070d', ink2:'#0a121c', ink3:'#101c29',
    steel:'#c9d6e2', steelMid:'#6b7a8b', steelDark:'#3c4757',
    gold:'#ffc31f', goldHi:'#ffe98a', goldLo:'#8a5a12',
    red:'#ff3b4e', redHi:'#ff9aa5', redLo:'#7d1220',
    cyan:'#5fe6ff', cyanLo:'#1d6f93',
    green:'#7dff9a', amber:'#ffae42', orange:'#ff7a2f',
    purple:'#c26cff', white:'#ffffff', sand:'#ffd9a0'
  };

  /* ------------------------------------------------- 3. pixel sprite system */
  // Sprites are string pixel-maps. '.' = transparent. Every row must be the
  // same length — validated on boot (see validateSprites()).
  const SPR = {};
  // Rows are padded to the widest row, so a short row can never corrupt a map.
  function spr(id, rows, pal){
    let w = 0;
    for(let i=0;i<rows.length;i++) if(rows[i].length>w) w = rows[i].length;
    const padded = rows.map(r => r.length===w ? r : r + '.'.repeat(w-r.length));
    SPR[id] = { id:id, rows:padded, pal:pal, w:w, h:padded.length, raw:rows };
  }

  function validateSprites(){
    let ok = true;
    const check = (kind, id, rows, w)=>{
      for(let i=0;i<rows.length;i++){
        if(rows[i].length !== w){
          ok = false;
          console.error('['+kind+'] "'+id+'" row '+i+' is '+rows[i].length+'px, expected '+w);
        }
      }
    };
    for(const id in SPR) check('sprite', id, SPR[id].raw.map(r=>r.padEnd(SPR[id].w,'.')), SPR[id].w);
    for(const id in GUNS){
      const gn = GUNS[id];
      for(let i=0;i<gn.raw.length;i++){
        if(gn.raw[i].length > GUN_W){
          ok = false;
          console.error('[gun] "'+id+'" row '+i+' is '+gn.raw[i].length+'px, max '+GUN_W);
        }
      }
      if(gn.raw.length !== GUN_H){
        ok = false;
        console.error('[gun] "'+id+'" has '+gn.raw.length+' rows, expected '+GUN_H);
      }
    }
    return ok;
  }

  // colour helpers (accent tinting for weapon art)
  function hexRGB(h){
    h = h.replace('#','');
    if(h.length===3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
  }
  function rgbHex(r,g2,b){
    const c = v=>('0'+Math.round(clamp(v,0,255)).toString(16)).slice(-2);
    return '#'+c(r)+c(g2)+c(b);
  }
  function mixHex(a,b,t){
    const A = hexRGB(a), B = hexRGB(b);
    return rgbHex(A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t, A[2]+(B[2]-A[2])*t);
  }
  const lighten = (h,t)=> mixHex(h,'#ffffff',t);
  const darken  = (h,t)=> mixHex(h,'#05080e',t);

  // ---- heart -----------------------------------------------------------
  spr('heart', [
    '..OO...OO..',
    '.OWWO.OHHO.',
    'OWWHHOHHHHO',
    'OWHHRRRRRHO',
    'OHHRRRRRRRO',
    'OHRRRRRRRDO',
    '.ORRRRRRDO.',
    '.ODRRRRDO..',
    '..ODRRDO...',
    '...ODDO....',
    '....OO.....'
  ], { O:'#3a060f', W:'#ffd6da', H:'#ff8f9c', R:'#ff3b4e', D:'#c11f37' });

  // ---- coin ------------------------------------------------------------
  spr('coin', [
    '....OOOO....',
    '..OORRRROO..',
    '.ORHWYYYRRO.',
    'ORHWYYYYYDRO',
    'ORWYYYEYYYDO',
    'ORYYYEEEYYDO',
    'ORYYEEEEEYDO',
    'ORYYYEEEYYDO',
    'ORHYYYEYYDRO',
    '.ORYYYYYYDO.',
    '..OODDDDOO..',
    '....OOOO....'
  ], { O:'#3d2405', R:'#a2711a', Y:'#ffc31f', W:'#fff6d0', H:'#ffe98a', D:'#8a5a12', E:'#7a4a0c' });

  // ---- skull -----------------------------------------------------------
  spr('skull', [
    '...OOOOO...',
    '..OWWWWWO..',
    '.OWWWWWWSO.',
    'OWWWWWWWWSO',
    'OWKKWWWKKSO',
    'OWKKWWWKKSO',
    'OWWWWKWWWSO',
    '.OWWKKKWWO.',
    '..OWKWKWO..',
    '..OWSWSWO..',
    '...OOOOO...'
  ], { O:'#241016', W:'#eef4fa', S:'#a8b6c6', K:'#180a10' });

  // ---- sparkle ---------------------------------------------------------
  spr('star', [
    '....Y....',
    '....H....',
    '...YHY...',
    '..YHHHY..',
    'YHHHWHHHY',
    '..YHHHY..',
    '...YHY...',
    '....H....',
    '....Y....'
  ], { Y:'#ffb300', H:'#ffe98a', W:'#fffdf0' });

  // ---- 5-point star ----------------------------------------------------
  spr('star5', [
    '.....O.....',
    '....OWO....',
    '....OWO....',
    '...OWYO....',
    'OOOOWYYOOOO',
    '.OWWYYYYYO.',
    '..OWYYYYO..',
    '..OWYYYDO..',
    '.OWYO.OYDO.',
    '.OYO...ODO.',
    '.OO.....OO.'
  ], { O:'#5a3a06', W:'#ffe98a', Y:'#ffc31f', D:'#c08b12' });

  // ---- companion cat ---------------------------------------------------
  spr('cat', [
    '.OO......OO.',
    '.OPO....OPO.',
    '.OFPOOOOPFO.',
    'OFFFFFFFFFFO',
    'OFVVVVVVVVFO',
    'OFVGCVVCGVFO',
    'OFVVVVVVVVFO',
    'OFFFFNNFFFFO',
    '.OFFKKKKFFO.',
    '..OFFFFFFO..',
    '...OOOOOO...'
  ], { O:'#180d21', F:'#6b5185', P:'#8f6fae', V:'#241733', G:'#7dff9a', C:'#dcffe6', N:'#ff9ad2', K:'#2b1a38' });

  // ---- shield ----------------------------------------------------------
  spr('shield', [
    'OOOOOOOOOOO',
    'OWBBBBBBBBO',
    'OWBBBGGBBBO',
    'OWBBGGGGBBO',
    'OWBBBGGBBBO',
    'OWBBBGGBBDO',
    '.OWBBBBBDO.',
    '.OWBBBBDO..',
    '..OWBBDO...',
    '...OWDO....',
    '....OO.....'
  ], { O:'#0b3320', B:'#47d47a', W:'#d8ffe6', G:'#eafff0', D:'#1f8a4c' });

  // ---- jetpack ---------------------------------------------------------
  spr('jetpack', [
    '..OOO...OOO..',
    '.OWTO...OTDO.',
    '.OWTOOOOOTDO.',
    '.OWTAAAAATDO.',
    '.OWTAGGGATDO.',
    '.OWTACGCATDO.',
    '.OWTAAAAATDO.',
    '.OWTOOOOOTDO.',
    '.OWTO...OTDO.',
    '.OOTO...OTOO.',
    '..OOO...OOO..',
    '...F.....F...',
    '..FRF...FRF..',
    '..RRR...RRR..'
  ], { O:'#331d05', T:'#d98b2a', W:'#ffd9a0', D:'#96601a', A:'#ffae42', G:'#ffd9a0', C:'#fff2b8', F:'#fff2b8', R:'#ff7a2f' });

  // ---- plasma grenade --------------------------------------------------
  spr('grenade', [
    '....OOO....',
    '...OSSSO...',
    '...OSWSO...',
    '..OOSSSOO..',
    '.OGHGGGGGO.',
    'OGHGGGGGGDO',
    'OAAAAAAAAAO',
    'OGHGGGGGGDO',
    'OGGGGGGGGDO',
    '.OGGGGGGDO.',
    '..OGGGGDO..',
    '...OOOOO...'
  ], { O:'#0c1f12', G:'#3f6f4a', H:'#8fd48a', D:'#264b2e', A:'#7dff9a', S:'#8fa3b8', W:'#e8f2ff' });

  // ---- energy cell (ammo) ---------------------------------------------
  spr('round', [
    '.OOOOO.',
    'OCCCCCO',
    'OCWWWCO',
    'OAAAAAO',
    'OAWCWAO',
    'OAAAAAO',
    'OMMMMMO',
    'OMWMMMO',
    'OMMMMMO',
    'OMMMMMO',
    '.OOOOO.'
  ], { O:'#141c26', C:'#c9d6e2', W:'#ffffff', A:'#5fe6ff', M:'#6b7a8b' });

  // ---- lock ------------------------------------------------------------
  spr('lock', [
    '...OOOOO...',
    '..OSSSSSO..',
    '.OSSOOOSSO.',
    '.OSO...OSO.',
    'OOOOOOOOOOO',
    'OMWMMMMMMMO',
    'OMMMKKKMMMO',
    'OMMMKKKMMMO',
    'OMMMMKMMMMO',
    'OMMMMKMMMDO',
    'OMMMMMMMMDO',
    'OOOOOOOOOOO'
  ], { O:'#26190a', S:'#c9d6e2', M:'#ffc31f', W:'#fff2b8', D:'#a2711a', K:'#5a3a06' });

  // ---- chevron ---------------------------------------------------------
  spr('chev', [
    'OO.....',
    'OWO....',
    'OYWO...',
    'OYYWO..',
    'OYYYWO.',
    'OYYWO..',
    'OYWO...',
    'OWO....',
    'OO.....'
  ], { O:'#141c26', Y:'#ffc31f', W:'#fff2b8' });

  // ---- crosshair / target ---------------------------------------------
  spr('target', [
    '....O....',
    '...OAO...',
    '.OOOAOOO.',
    '.OA...AO.',
    'OAA.C.AAO',
    '.OA...AO.',
    '.OOOAOOO.',
    '...OAO...',
    '....O....'
  ], { O:'#1a1020', A:'#ff5c50', C:'#fff2b8' });

  // ---- wave / chevron banner marker ------------------------------------
  spr('bolt', [
    '....OOO..',
    '...OAAO..',
    '..OAAO...',
    '.OAAWO...',
    'OAAWWOOO.',
    '.OWWAAAO.',
    '..OWAAO..',
    '...OAAO..',
    '....OAO..',
    '.....OO..'
  ], { O:'#3a2c05', A:'#ffc31f', W:'#fff6d0' });

  // ---- skull-and-bolt: boss phase marker -------------------------------
  spr('core', [
    '...OOOOO...',
    '..OAAAAAO..',
    '.OAAWWWAAO.',
    'OAAWWCWWAAO',
    'OAWWCCCWWAO',
    'OAAWWCWWAAO',
    '.OAAWWWAAO.',
    '..OAAAAAO..',
    '...OOOOO...'
  ], { O:'#2a1020', A:'#ff5c50', W:'#ffb37a', C:'#fff6d0' });

  const _sprCache = new Map();
  function spriteCanvas(id, scale, variant){
    const s = SPR[id];
    if(!s) return null;
    const key = id+'|'+scale+'|'+(variant||'');
    let c = _sprCache.get(key);
    if(c) return c;
    c = document.createElement('canvas');
    c.width = s.w*scale; c.height = s.h*scale;
    const x = c.getContext('2d');
    let pal = s.pal;
    if(variant){
      pal = {};
      for(const k in s.pal) pal[k] = s.pal[k];
      const parts = variant.split(',');
      for(let i=0;i<parts.length;i++){
        const kv = parts[i].split(':');
        if(kv.length===2) pal[kv[0]] = kv[1];
      }
    }
    for(let r=0;r<s.h;r++){
      const row = s.rows[r];
      for(let q=0;q<s.w;q++){
        const col = pal[row[q]];
        if(!col || col==='none') continue;
        x.fillStyle = col;
        x.fillRect(q*scale, r*scale, scale, scale);
      }
    }
    _sprCache.set(key, c);
    return c;
  }

  // top-left anchored blit
  function blit(id, x, y, scale, o){
    o = o || {};
    const c = spriteCanvas(id, scale||1, o.variant);
    if(!c) return;
    g.save();
    if(o.alpha!=null) g.globalAlpha *= o.alpha;
    g.drawImage(c, Math.round(x), Math.round(y));
    if(o.glow){
      g.globalCompositeOperation='lighter';
      g.globalAlpha *= o.glow;
      g.drawImage(c, Math.round(x), Math.round(y));
    }
    g.restore();
  }

  // center anchored blit with scale/rotation
  function blitEx(id, cx, cy, scale, o){
    o = o || {};
    const c = spriteCanvas(id, scale||1, o.variant);
    if(!c) return;
    g.save();
    if(o.alpha!=null) g.globalAlpha *= o.alpha;
    g.translate(Math.round(cx), Math.round(cy));
    if(o.rot) g.rotate(o.rot);
    if(o.sx!=null || o.sy!=null) g.scale(o.sx==null?1:o.sx, o.sy==null?1:o.sy);
    g.drawImage(c, -c.width/2, -c.height/2);
    g.restore();
  }

  function spriteW(id, scale){ return SPR[id].w*(scale||1); }
  function spriteH(id, scale){ return SPR[id].h*(scale||1); }

  /* --------------------------------------------- 4. outlined weapon icons */
  // Guns are pixel-maps too, but their palette carries a per-weapon accent
  // (energy colour) injected at bake time, and a 1px dark outline is derived
  // from the silhouette. Rows are padded, so short rows are safe.
  //   . transparent   k panel line   d dark metal   m mid metal   l light metal
  //   w hot spec      s grip         p grip light   a accent      g accent glow
  //   c core white    e emitter dark
  const GUN_W = 32, GUN_H = 16;
  const GUN_PAL = {
    k:'#141c26', d:'#2b3547', m:'#5d6f85', l:'#9fb2c8', w:'#e6f1ff',
    s:'#1b232e', p:'#3d4b5d', e:'#1d2530'
  };

  const GUNS = {};
  function gun(id, rows){
    const padded = rows.map(r => r.length===GUN_W ? r : r + '.'.repeat(Math.max(0,GUN_W-r.length)));
    GUNS[id] = { id:id, rows:padded, raw:rows };
  }

  // --- energy sidearm ------------------------------------------
  gun('pistol', [
    '',
    '',
    '',
    '.........lllllllllll',
    '........mlwwllllllllm.....a',
    '........mmaaaammmmmmllllllaa',
    '........mmaggammmmmmmmmmmmaca',
    '........mmacgammmmmmmmmmmmaca',
    '........mmaaaammmmmmddddddaa',
    '........ddddddddddddd.....a',
    '........dspsss.k.k',
    '.........spsss..k',
    '........spsss',
    '........spss',
    '.......spss',
    '.......spss'
  ]);

  // --- plasma repeater -----------------------------------------
  gun('mg', [
    '',
    '..........ddddd',
    '.........dkkkkda',
    '......mllwwllllllllm.......a',
    '......mmmmmmmmmmmmmmlllllllaaa',
    '..ppppmmaaaammmmmmmmmkmkmkmagca',
    '.sssssmmaggammmmmmmmmkmkmkmagca',
    '.sssssmmacgammmmmmmmdddddddaaa',
    '.sssssmmaaaammmmmmmm.......a',
    '.sssssmmmmmmmmmmmmmm',
    '.ddddddddddddddddddd',
    '.......spskk.lllll',
    '.......spsssmwmmmmm',
    '......spsss.mwmmmmm',
    '......spss..mwmmmmm',
    '.....spss....ddddd'
  ]);

  // --- scatter blaster -----------------------------------------
  gun('spread', [
    '',
    '..........................aa',
    '................llllllllllaga',
    '................mmmmmmmmmmagca',
    '......mlwwllllllmmmmmmmmmmaga',
    '......mmmmmmmmmmmkkkkkkkk.aa',
    '..ppppmmaaaammmmm',
    '.sssssmmaggammmmm',
    '.sssssmmaggammmmmkkkkkkkk.aa',
    '.sssssmmaaaammmmllllllllllaga',
    '.sssssmmmmmmmmmmmmmmmmmmmmagca',
    '.dddddddddddddddddddddddddaga',
    '.......spsss......mmmmm...aa',
    '.......spsss......ddddd',
    '......spsss',
    '......spss'
  ]);

  // --- missile launcher ----------------------------------------
  gun('rocket', [
    '........................aaa',
    '...........dddd.........aaa',
    '..........dkkkda........aaa',
    '..ddd......dddd.........llaa',
    '.dkkmllwwllllllllllllllmmmaga',
    '.dkkmmmmmmmmmmmmmmmmmmmmmmagg',
    '.dkkmmaaaaaaaaaaaammmmmmmmagcc',
    '.dkkmmaggccccccggammmmmmmmagcca',
    '.dkkmmaggggggggggammmmmmmmagcca',
    '.dkkmmaaaaaaaaaaaammmmmmmmagcc',
    '.dkkmmmmmmmmmmmmmmmmmmmmmmagg',
    '.dkkddddddddddddddddddddmmaga',
    '..ddk...kspsss..........mmaa',
    '.........spsss..........aaa',
    '........spsss...........aaa',
    '........spss............aaa'
  ]);

  // --- plasma projector ----------------------------------------
  gun('flame', [
    '',
    '',
    '.aaaaaa',
    '..gggg.a..................aaaa',
    'agggggga..mllwwllllllm...aaaaa',
    'agccggga..mmmmmmmmmmmmlllaagga',
    'agccgggdddmmaaaaammmmmmmmaagcc',
    'kkkkkkkdddmmagggammmmmmmmaagcc',
    'agccgggdddmmaaaaammmmmmmmaagcc',
    'agccgggdddmmmmmmmmmmmmmmmaagga',
    'agccggga..dddddddddddd...aaaaa',
    'agggggga.....spsss........aaaa',
    '..gggg.a.....spsss',
    '.aaaaaa.....spsss',
    '............spss',
    '...........spss'
  ]);

  // --- seeker launcher -----------------------------------------
  gun('homing', [
    '.......aaaa',
    '........cd',
    '........dd.........lllllllaaa',
    '......llwwlllllllllmmmmmmmaacc',
    '.....mkkkkkkkkkkkkkdddddddaaa',
    '..pppmmmmmmmmmmmmmmm',
    '.ssssmmmaaaaammmmmmlllllllaaa',
    '.ssssmmmagggammmmmmmmmmmmmaacc',
    '.ssssmmmagcgammmmmmdddddddaaa',
    '.ssssmmmaaaaammmmmmm',
    '.ddddmmmmmmmmmmmmmmlllllllaaa',
    '.....mkkkkkkkkkkkkkmmmmmmmaacc',
    '.....dddddddddddddddddddddaaa',
    '.........spsss',
    '.........spsss',
    '........spsss'
  ]);

  // --- grenade drum launcher -----------------------------------
  gun('grenades', [
    '',
    '',
    '...........mmmmmmm',
    '..........lllllllll',
    '.........mmaaakkaaam.......a',
    '......mllmmacakkacamlllllllaaa',
    '..ppppmmmmmaaakkaaammmkmkmmagca',
    '.sssssmmmmmkkaaakkmmmmkmkmmagca',
    '.sssssmmmmmkkacakkmmdddddddaaa',
    '.sssssmmmmmkkaaakkmm.......a',
    '.dddddmmmmmaaakkaaam',
    '........spsssakkacam',
    '........spsssakkaaa',
    '.......spsssddddddd',
    '.......spss',
    '......spss'
  ]);

  // --- vehicle cannon ------------------------------------------
  gun('cannon', [
    '',
    '',
    '.llllllllll...............aaa',
    'mmmmmmmmmmmm.............aaaaa',
    'm.ddddddd.mmlllllllllllllagggg',
    'md.aaaaa.dmmmmmkmmkmmkmmmagccc',
    'mdagggggadmmmmmkmmkmmkmmmkkkkk',
    'mdagcccgadmmmmmkmmkmmkmmmagccc',
    'mdagcccgadmmmmmkmmkmmkmmmagccc',
    'mdagggggadmmdddddddddddddagggg',
    'md.aaaaa.dmm.............aaaaa',
    'm.ddddddd.mm..............aaa',
    'mmmmmmmmmmmm',
    'ddddddddddd',
    '....dpppppd',
    '....ddddddd'
  ]);

  const _gunCache = new Map();

  function bakeGun(type, accent, glowOnly){
    const gn = GUNS[type] || GUNS.pistol;
    const pal = {};
    for(const k in GUN_PAL) pal[k] = GUN_PAL[k];
    pal.a = accent;
    pal.g = lighten(accent,0.42);
    pal.c = lighten(accent,0.80);
    if(glowOnly){
      for(const k in pal) if(k!=='a' && k!=='g' && k!=='c') pal[k] = null;
    }
    const w = GUN_W+2, h = GUN_H+2;
    const base = document.createElement('canvas'); base.width=w; base.height=h;
    const bx = base.getContext('2d');
    for(let r=0;r<gn.rows.length;r++){
      const row = gn.rows[r];
      for(let q=0;q<row.length;q++){
        const col = pal[row[q]];
        if(!col) continue;
        bx.fillStyle = col;
        bx.fillRect(q+1, r+1, 1, 1);
      }
    }
    if(glowOnly) return base;

    // silhouette -> 8-way outline
    const sil = document.createElement('canvas'); sil.width=w; sil.height=h;
    const sx = sil.getContext('2d');
    sx.drawImage(base,0,0);
    sx.globalCompositeOperation = 'source-in';
    sx.fillStyle = '#05080e';
    sx.fillRect(0,0,w,h);
    const out = document.createElement('canvas'); out.width=w; out.height=h;
    const ox = out.getContext('2d');
    for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++){
      if(!dx && !dy) continue;
      ox.drawImage(sil, dx, dy);
    }
    ox.drawImage(base,0,0);
    return out;
  }

  function gunCanvas(type, accent){
    const key = type+'|'+accent;
    let c = _gunCache.get(key);
    if(!c){ c = bakeGun(type, accent, false); _gunCache.set(key,c); }
    return c;
  }
  function gunGlow(type, accent){
    const key = 'glow|'+type+'|'+accent;
    let c = _gunCache.get(key);
    if(!c){ c = bakeGun(type, accent, true); _gunCache.set(key,c); }
    return c;
  }

  // left/top anchored
  function drawGun(type, x, y, scale, accent, o){
    o = o || {};
    const c = gunCanvas(type, accent);
    g.save();
    if(o.alpha!=null) g.globalAlpha *= o.alpha;
    g.translate(Math.round(x), Math.round(y));
    if(o.flip){ g.translate(c.width*scale,0); g.scale(-1,1); }
    g.drawImage(c, 0, 0, c.width*scale, c.height*scale);
    // energy pulse on the accent pixels only
    const pulse = o.pulse==null ? 0.18+Math.sin(A.t*4)*0.12 : o.pulse;
    if(pulse>0){
      const gl = gunGlow(type, accent);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = pulse;
      g.drawImage(gl, 0, 0, gl.width*scale, gl.height*scale);
    }
    if(o.flash>0){
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = o.flash*0.85;
      g.drawImage(c, 0, 0, c.width*scale, c.height*scale);
    }
    g.restore();
  }
  function gunW(scale){ return (GUN_W+2)*scale; }
  function gunH(scale){ return (GUN_H+2)*scale; }

  /* ------------------------------------------------------- 5. HUD chrome */
  function text(str, x, y, size, color, align, bold){
    g.font = (bold===false?'':'bold ') + Math.round(size*0.65) + 'px ' + FONT;
    g.textAlign = align||'left';
    g.textBaseline = 'alphabetic';
    g.fillStyle = 'rgba(0,0,0,0.85)';
    g.fillText(str, x+2, y+2);
    g.fillStyle = color||'#fff';
    g.fillText(str, x, y);
  }
  function textW(str, size){
    g.font = 'bold ' + Math.round(size*0.65) + 'px ' + FONT;
    return g.measureText(str).width;
  }
  function textScale(){ return 1; }

  let _scanPat = null;
  function scanPattern(){
    if(_scanPat) return _scanPat;
    const c = document.createElement('canvas'); c.width=2; c.height=3;
    const x = c.getContext('2d');
    x.fillStyle = 'rgba(150,220,255,0.045)';
    x.fillRect(0,0,2,1);
    _scanPat = g.createPattern(c,'repeat');
    return _scanPat;
  }

  // angular panel path: notched top-left + bottom-right
  function cutPath(x,y,w,h,cut){
    g.beginPath();
    g.moveTo(x+cut,y); g.lineTo(x+w,y);
    g.lineTo(x+w,y+h-cut); g.lineTo(x+w-cut,y+h);
    g.lineTo(x,y+h); g.lineTo(x,y+cut);
    g.closePath();
  }

  /**
   * Core HUD panel.
   * o = { cut, side:'left'|'right'|'none', title, titleColor, alpha, glow, stripes }
   */
  function panel(x,y,w,h,accent,o){
    o = o || {};
    const cut = o.cut==null ? 10 : o.cut;
    x=Math.round(x); y=Math.round(y); w=Math.round(w); h=Math.round(h);
    g.save();
    if(o.alpha!=null) g.globalAlpha *= o.alpha;

    // drop shadow
    g.save();
    g.globalAlpha *= 0.45; g.fillStyle='#000';
    cutPath(x+3,y+4,w,h,cut); g.fill();
    g.restore();

    // body
    cutPath(x,y,w,h,cut);
    const bg = g.createLinearGradient(x,y,x,y+h);
    bg.addColorStop(0,   'rgba(20,34,50,0.90)');
    bg.addColorStop(0.45,'rgba(8,16,26,0.86)');
    bg.addColorStop(1,   'rgba(4,8,14,0.90)');
    g.fillStyle = bg; g.fill();

    // scanlines
    g.save(); cutPath(x,y,w,h,cut); g.clip();
    g.fillStyle = scanPattern(); g.fillRect(x,y,w,h);
    if(o.stripes){
      g.globalAlpha *= 0.20;
      hazardStripes(x,y,w,h,o.stripes.speed||30,o.stripes.color||accent);
    }
    // inner sheen
    g.globalAlpha = 0.10; g.fillStyle=accent; g.fillRect(x,y,w,2);
    g.restore();

    // outline
    g.globalAlpha *= 0.9;
    g.strokeStyle = 'rgba(0,0,0,0.9)'; g.lineWidth=3;
    cutPath(x+0.5,y+0.5,w-1,h-1,cut); g.stroke();
    g.strokeStyle = accent; g.lineWidth=1;
    cutPath(x+0.5,y+0.5,w-1,h-1,cut); g.stroke();

    // accent spine
    const side = o.side || 'left';
    if(side==='left'){ R(x+1,y+cut,3,h-cut-1,accent); R(x+1,y+cut,3,10,'rgba(255,255,255,0.5)'); }
    else if(side==='right'){ R(x+w-4,y+1,3,h-cut-1,accent); R(x+w-4,y+1,3,10,'rgba(255,255,255,0.5)'); }
    else if(side==='top'){ R(x+cut,y+1,w-cut-1,3,accent); }
    else if(side==='bottom'){ R(x+1,y+h-4,w-cut-1,3,accent); }

    // corner brackets
    g.strokeStyle='rgba(255,255,255,0.55)'; g.lineWidth=1; g.beginPath();
    g.moveTo(x+w-1.5,y+7.5); g.lineTo(x+w-1.5,y+1.5); g.lineTo(x+w-7.5,y+1.5);
    g.moveTo(x+1.5,y+h-7.5); g.lineTo(x+1.5,y+h-1.5); g.lineTo(x+7.5,y+h-1.5);
    g.stroke();

    if(o.glow){
      g.globalCompositeOperation='lighter';
      g.globalAlpha = o.glow*0.35;
      g.strokeStyle = accent; g.lineWidth=2;
      cutPath(x+0.5,y+0.5,w-1,h-1,cut); g.stroke();
    }
    g.restore();

    if(o.title){
      const tw = Math.ceil(textW(o.title,8))+14;
      const tx = side==='right' ? x+w-tw-8 : x+8;
      g.save();
      if(o.alpha!=null) g.globalAlpha *= o.alpha;
      g.beginPath();
      g.moveTo(tx,y-9); g.lineTo(tx+tw,y-9); g.lineTo(tx+tw-6,y+1); g.lineTo(tx+6,y+1);
      g.closePath();
      g.fillStyle='rgba(4,8,14,0.95)'; g.fill();
      g.strokeStyle=accent; g.lineWidth=1; g.globalAlpha*=0.85; g.stroke();
      g.globalAlpha=1;
      text(o.title, tx+tw/2, y-2, 8, o.titleColor||accent, 'center');
      g.restore();
    }
  }

  function hazardStripes(x,y,w,h,speed,color){
    const t = (A.t*speed)%32;
    g.save();
    g.beginPath(); g.rect(x,y,w,h); g.clip();
    g.strokeStyle = color; g.lineWidth = 8;
    g.beginPath();
    for(let i=-h-32;i<w+32;i+=32){
      g.moveTo(x+i+t, y+h);
      g.lineTo(x+i+t+h, y);
    }
    g.stroke();
    g.restore();
  }

  /**
   * Segmented bar with lagging "ghost" damage layer.
   * o = { segments, ghost (0..1), ghostColor, bg, gloss, blink }
   */
  function bar(x,y,w,h,ratio,color,o){
    o = o || {};
    x=Math.round(x); y=Math.round(y); w=Math.round(w); h=Math.round(h);
    ratio = clamp(ratio,0,1);
    const segs = o.segments || 0;
    g.save();
    // frame + track
    R(x-2,y-2,w+4,h+4,'rgba(0,0,0,0.85)');
    R(x-1,y-1,w+2,h+2,'rgba(140,170,200,0.18)');
    R(x,y,w,h,o.bg||'rgba(10,18,28,0.95)');
    // ghost
    if(o.ghost!=null && o.ghost>ratio){
      R(x,y,Math.round(w*clamp(o.ghost,0,1)),h,o.ghostColor||'rgba(255,255,255,0.42)');
    }
    // fill
    const fw = Math.round(w*ratio);
    if(fw>0){
      const grad = g.createLinearGradient(x,y,x,y+h);
      grad.addColorStop(0, color);
      grad.addColorStop(0.5, color);
      grad.addColorStop(1, 'rgba(0,0,0,0.45)');
      g.fillStyle = grad; g.fillRect(x,y,fw,h);
      R(x,y,fw,1,'rgba(255,255,255,0.55)');
      // leading edge
      if(ratio<1) R(x+fw-1,y,1,h,'rgba(255,255,255,0.8)');
    }
    // segment notches
    if(segs>1){
      g.fillStyle='rgba(0,0,0,0.75)';
      for(let i=1;i<segs;i++) g.fillRect(x+Math.round(i*w/segs),y,1,h);
    }
    if(o.blink){
      g.globalCompositeOperation='lighter';
      g.globalAlpha = o.blink*0.5;
      R(x,y,w,h,color);
    }
    g.restore();
  }

  // small rounded/cut chip used for secondary ammo, statuses, key hints
  function chip(x,y,w,h,accent,o){
    o = o||{};
    x=Math.round(x); y=Math.round(y); w=Math.round(w); h=Math.round(h);
    g.save();
    if(o.alpha!=null) g.globalAlpha *= o.alpha;
    R(x+2,y+3,w,h,'rgba(0,0,0,0.45)');
    const bg=g.createLinearGradient(x,y,x,y+h);
    bg.addColorStop(0, o.active?'rgba(26,44,62,0.95)':'rgba(10,18,28,0.9)');
    bg.addColorStop(1, 'rgba(4,8,14,0.92)');
    g.fillStyle=bg; g.fillRect(x,y,w,h);
    g.strokeStyle='rgba(0,0,0,0.9)'; g.lineWidth=2; g.strokeRect(x-0.5,y-0.5,w+1,h+1);
    g.strokeStyle=accent; g.globalAlpha *= o.active?1:0.55; g.lineWidth=1;
    g.strokeRect(x+0.5,y+0.5,w-1,h-1);
    g.globalAlpha=1;
    R(x,y,3,h,accent);
    if(o.active) R(x,y,w,1,'rgba(255,255,255,0.28)');
    g.restore();
  }

  // odometer / rolling number
  function odometer(value, rightX, baseY, size, color, digits, dimColor){
    const fs = Math.round(size*0.65);
    g.save();
    g.font = 'bold '+fs+'px '+FONT;
    g.textAlign = 'center';
    const dw = Math.ceil(g.measureText('0').width)+2;
    const cell = fs+4;
    const maxV = Math.pow(10,digits)-1;
    const v = clamp(value,0,maxV);
    const istr = String(Math.floor(v)).padStart(digits,'0');
    for(let i=0;i<digits;i++){
      const k = digits-1-i;
      const cx = rightX - (digits-1-i)*dw - dw/2;
      const p = Math.pow(10,k);
      const f = v/p;
      const d = Math.floor(f)%10;
      const frac = f-Math.floor(f);
      const roll = frac>0.9 ? (frac-0.9)/0.1 : 0;
      const isLead = istr[i]==='0' && parseInt(istr.slice(0,i+1),10)===0 && i<digits-1;
      const col = isLead ? (dimColor||'rgba(255,255,255,0.16)') : color;
      g.save();
      g.beginPath(); g.rect(cx-dw/2, baseY-fs-2, dw, fs+6); g.clip();
      g.font = 'bold '+fs+'px '+FONT; g.textAlign='center';
      const yA = baseY - roll*cell;
      g.fillStyle='rgba(0,0,0,0.85)'; g.fillText(String(d), cx+2, yA+2);
      g.fillStyle=col; g.fillText(String(d), cx, yA);
      if(roll>0){
        const yB = baseY + (1-roll)*cell;
        g.fillStyle='rgba(0,0,0,0.85)'; g.fillText(String((d+1)%10), cx+2, yB+2);
        g.fillStyle=col; g.fillText(String((d+1)%10), cx, yB);
      }
      g.restore();
    }
    g.restore();
    return digits*dw;
  }

  /* ------------------------------------------------------------- 6. i18n */
  const LANGS = {
    en: {
      'hud.score':'SCORE','hud.vitals':'VITALS','hud.armory':'ARMORY','hud.bank':'BANK',
      'hud.support':'SUPPORT','hud.threat':'THREAT','hud.pickup':'PICKUP','hud.swap':'SWAP',
      'hud.coinsTotal':'TOTAL','hud.wave':'WAVE {number}','hud.bossWave':'BOSS WAVE',
      'hud.getReady':'GET READY','hud.chain':'{count}x CHAIN','hud.god':'GOD MODE',
      'hud.lifeIn':'LIFE','hud.reserve':'RESERVE','hud.online':'ONLINE',
      'boss.warning':'WARNING','boss.name':'LEVIATHAN',
      'boss.taunt1':'You dare approach?','boss.taunt2':'Prepare to drown.',
      'boss.taunt3':'No mercy.','boss.taunt4':'Die.',
      'vehicle.weapon':'CANNON','portal.enter':'ENTER PORTAL',
      'dialogue.enemyName':'ENEMY','dialogue.heroName':'HERO',
      'hud.guided':'HOMING x{count}','hud.grenade':'GRENADE x{count}',
      'pickup.jetpack':'JETPACK','pickup.jetpackHelp':'PRESS UP TO FLY',
      'mission.label':'MISSION {number}','mission.name':'DESERT STORM','mission.start':'START',
      'weapon.pistol':'PISTOL','weapon.mg':'M.GUN','weapon.spread':'SPREAD','weapon.rocket':'ROCKET',
      'weapon.flame':'FLAME','weapon.grenades':'GRENADE','weapon.homing':'HOMING',
      'surv.taunt.0':'Bring it on!','surv.hint.0':'Collect coins for lives!',
      'streak.1':'KILL STREAK','streak.2':'UNSTOPPABLE','streak.3':'RAMPAGE','streak.4':'GODLIKE','streak.5':'LEGENDARY'
    },
    es: {
      'hud.score':'PUNTOS','hud.vitals':'VITALES','hud.armory':'ARSENAL','hud.bank':'BANCO',
      'hud.support':'APOYO','hud.threat':'AMENAZA','hud.pickup':'OBJETO','hud.swap':'CAMBIAR',
      'hud.coinsTotal':'TOTAL','hud.wave':'OLEADA {number}','hud.bossWave':'OLEADA JEFE',
      'hud.getReady':'PREPARATE','hud.chain':'CADENA {count}x','hud.god':'MODO DIOS',
      'hud.lifeIn':'VIDA','hud.reserve':'RESERVA','hud.online':'ACTIVO',
      'boss.warning':'PELIGRO','boss.name':'LEVIATAN',
      'boss.taunt1':'Te atreves a acercarte?','boss.taunt2':'Preparate a hundirte.',
      'boss.taunt3':'Sin piedad.','boss.taunt4':'Muere.',
      'vehicle.weapon':'CANON','portal.enter':'ENTRAR AL PORTAL',
      'dialogue.enemyName':'ENEMIGO','dialogue.heroName':'HEROE',
      'hud.guided':'TELEDIRIGIDO x{count}','hud.grenade':'GRANADA x{count}',
      'pickup.jetpack':'JETPACK','pickup.jetpackHelp':'PULSA ARRIBA PARA VOLAR',
      'mission.label':'MISION {number}','mission.name':'TORMENTA DEL DESIERTO','mission.start':'INICIO',
      'weapon.pistol':'PISTOLA','weapon.mg':'AMETRA.','weapon.spread':'DISPERSA','weapon.rocket':'COHETE',
      'weapon.flame':'LLAMAS','weapon.grenades':'GRANADA','weapon.homing':'RASTREO',
      'surv.taunt.0':'Vengan por mi!','surv.hint.0':'Junta monedas para vidas!'
    },
    fr: {
      'hud.score':'SCORE','hud.vitals':'VITAUX','hud.armory':'ARSENAL','hud.bank':'BANQUE',
      'hud.support':'SOUTIEN','hud.threat':'MENACE','hud.pickup':'OBJET','hud.swap':'CHANGER',
      'hud.coinsTotal':'TOTAL','hud.wave':'VAGUE {number}','hud.bossWave':'VAGUE BOSS',
      'hud.getReady':'PRET ?','hud.chain':'CHAINE {count}x','hud.god':'MODE DIEU',
      'hud.lifeIn':'VIE','hud.reserve':'RESERVE','hud.online':'ACTIF',
      'boss.warning':'ALERTE','boss.name':'LEVIATHAN',
      'boss.taunt1':'Tu oses approcher ?','boss.taunt2':'Prepare-toi a couler.',
      'boss.taunt3':'Aucune pitie.','boss.taunt4':'Meurs.',
      'vehicle.weapon':'CANON','portal.enter':'ENTRER DANS LE PORTAIL',
      'dialogue.enemyName':'ENNEMI','dialogue.heroName':'HEROS',
      'hud.guided':'GUIDE x{count}','hud.grenade':'GRENADE x{count}',
      'pickup.jetpack':'JETPACK','pickup.jetpackHelp':'HAUT POUR VOLER',
      'mission.label':'MISSION {number}','mission.name':'TEMPETE DU DESERT','mission.start':'DEPART',
      'weapon.pistol':'PISTOLET','weapon.mg':'MITRAIL.','weapon.spread':'DISPERSION','weapon.rocket':'ROQUETTE',
      'weapon.flame':'FLAMMES','weapon.grenades':'GRENADE','weapon.homing':'GUIDE',
      'surv.taunt.0':'Amenez-vous !','surv.hint.0':'Ramassez des pieces !'
    },
    'zh-Hans': {
      'hud.score':'得分','hud.vitals':'生命','hud.armory':'军械','hud.bank':'金库',
      'hud.support':'支援','hud.threat':'威胁','hud.pickup':'拾取','hud.swap':'切换',
      'hud.coinsTotal':'总计','hud.wave':'第 {number} 波','hud.bossWave':'首领波',
      'hud.getReady':'准备','hud.chain':'{count} 连击','hud.god':'无敌模式',
      'hud.lifeIn':'生命','hud.reserve':'备弹','hud.online':'在线',
      'boss.warning':'警告','boss.name':'利维坦',
      'boss.taunt1':'你敢靠近?','boss.taunt2':'沉下去吧。',
      'boss.taunt3':'毫不留情。','boss.taunt4':'去死。',
      'vehicle.weapon':'火炮','portal.enter':'进入传送门',
      'dialogue.enemyName':'敌人','dialogue.heroName':'英雄',
      'hud.guided':'追踪弹 x{count}','hud.grenade':'手雷 x{count}',
      'pickup.jetpack':'喷射背包','pickup.jetpackHelp':'按上键飞行',
      'mission.label':'任务 {number}','mission.name':'沙漠风暴','mission.start':'开始',
      'weapon.pistol':'手枪','weapon.mg':'机枪','weapon.spread':'散弹','weapon.rocket':'火箭',
      'weapon.flame':'火焰','weapon.grenades':'手雷','weapon.homing':'追踪',
      'surv.taunt.0':'放马过来!','surv.hint.0':'收集金币换命!'
    },
    ja: {
      'hud.score':'スコア','hud.vitals':'ライフ','hud.armory':'ぶき','hud.bank':'コイン',
      'hud.support':'サポート','hud.threat':'キケン','hud.pickup':'ひろう','hud.swap':'こうかん',
      'hud.coinsTotal':'ごうけい','hud.wave':'ウェーブ {number}','hud.bossWave':'ボスウェーブ',
      'hud.getReady':'じゅんび','hud.chain':'{count}れんさ','hud.god':'ゴッドモード',
      'hud.lifeIn':'ライフ','hud.reserve':'よび','hud.online':'かどう',
      'boss.warning':'けいこく','boss.name':'リヴァイアサン',
      'boss.taunt1':'ちかづく気か?','boss.taunt2':'しずめてやる。',
      'boss.taunt3':'ようしゃはしない。','boss.taunt4':'しね。',
      'vehicle.weapon':'キャノン','portal.enter':'ポータルへ',
      'dialogue.enemyName':'てき','dialogue.heroName':'ヒーロー',
      'hud.guided':'ホーミング x{count}','hud.grenade':'グレネード x{count}',
      'pickup.jetpack':'ジェットパック','pickup.jetpackHelp':'うえキーでとぶ',
      'mission.label':'ミッション {number}','mission.name':'デザートストーム','mission.start':'スタート',
      'weapon.pistol':'ピストル','weapon.mg':'マシンガン','weapon.spread':'スプレッド','weapon.rocket':'ロケット',
      'weapon.flame':'かえん','weapon.grenades':'グレネード','weapon.homing':'ホーミング',
      'surv.taunt.0':'かかってこい!','surv.hint.0':'コインでライフ!'
    },
    ko: {
      'hud.score':'점수','hud.vitals':'생명','hud.armory':'무기고','hud.bank':'금고',
      'hud.support':'지원','hud.threat':'위협','hud.pickup':'획득','hud.swap':'교체',
      'hud.coinsTotal':'합계','hud.wave':'웨이브 {number}','hud.bossWave':'보스 웨이브',
      'hud.getReady':'준비','hud.chain':'{count}연쇄','hud.god':'무적 모드',
      'hud.lifeIn':'생명','hud.reserve':'예비','hud.online':'가동',
      'boss.warning':'경고','boss.name':'리바이어던',
      'boss.taunt1':'감히 다가오느냐?','boss.taunt2':'가라앉을 준비를 해라.',
      'boss.taunt3':'자비는 없다.','boss.taunt4':'죽어라.',
      'vehicle.weapon':'캐논','portal.enter':'포털 진입',
      'dialogue.enemyName':'적','dialogue.heroName':'영웅',
      'hud.guided':'유도탄 x{count}','hud.grenade':'수류탄 x{count}',
      'pickup.jetpack':'제트팩','pickup.jetpackHelp':'위 키로 비행',
      'mission.label':'미션 {number}','mission.name':'사막 폭풍','mission.start':'시작',
      'weapon.pistol':'권총','weapon.mg':'기관총','weapon.spread':'산탄','weapon.rocket':'로켓',
      'weapon.flame':'화염','weapon.grenades':'수류탄','weapon.homing':'유도',
      'surv.taunt.0':'덤벼라!','surv.hint.0':'코인을 모아 생명을!'
    }
  };
  let LANG = 'en';
  function tr(key, vars){
    const tbl = LANGS[LANG] || LANGS.en;
    let s = tbl[key];
    if(s==null) s = LANGS.en[key];
    if(s==null) s = key;
    if(vars) for(const k in vars) s = s.split('{'+k+'}').join(vars[k]);
    return s;
  }

  /* ------------------------------------------------------------ 7. state */
  const WEAPONS = {
    pistol:   {nameKey:'weapon.pistol',   ammo:999, firing:{interval:0.18}, accent:'#7ad0ff'},
    mg:       {nameKey:'weapon.mg',       ammo:200, firing:{interval:0.07}, accent:'#ffe76a'},
    spread:   {nameKey:'weapon.spread',   ammo:80,  firing:{interval:0.22}, accent:'#68efff'},
    rocket:   {nameKey:'weapon.rocket',   ammo:30,  firing:{interval:0.45}, accent:'#ff6845'},
    flame:    {nameKey:'weapon.flame',    ammo:150, firing:{interval:0.05}, accent:'#ff9a38'},
    grenades: {nameKey:'weapon.grenades', ammo:20,  firing:{interval:0.8},  accent:'#9aff8a'},
    homing:   {nameKey:'weapon.homing',   ammo:24,  firing:{interval:0.6},  accent:'#c26cff'},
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
      bannerT: 4,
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
      isBossWave: false,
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
      companionT: 42,
      companionMax: 60,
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

  // animation / presentation state (never read by gameplay)
  function makeA(src){
    return {
      t: 0, dt: 1/60, boot: 0, fps: 60,
      scoreShown: src.score,
      scoreFlash: 0,
      coinsShown: src.globalCoins,
      coinPop: 0, coinSpin: 0, prevCoins: src.coins,
      ammoGhost: 1, ammoPop: 0,
      lives: src.lives, heartGhosts: [], heartPop: 0,
      weaponFlash: 0, weaponBounce: 0, prevWeapon: src.player.weapon,
      comboPop: 0, prevCombo: 0,
      streakPop: 0, prevStreak: 0,
      bossGhost: 1, bossHit: 0, prevBossHp: -1,
      chatT: 0, chatMsg: null,
      pickupPop: 0, prevPickup: null,
      waveSlamT: 0, prevWave: -1,
      shake: 0, shakeT: 0,
      hurtPrev: 0,
      sparks: []
    };
  }

  let G = makeG();
  let A = makeA(G);
  window.G = G;

  function kick(amount){ A.shake = Math.max(A.shake, amount); }

  /* ------------------------------------------------- 8. HUD sub-modules */
  // Boot slide-in helper: returns {a, off} for a panel with given delay.
  function intro(delay, dist){
    const t = clamp((A.boot-delay)/0.45, 0, 1);
    if(t<=0) return {a:0, off:dist, hidden:true};
    return { a: easeOutCubic(t), off: (1-easeOutBack(t))*dist, hidden:false };
  }

  function weaponAccentOf(p){
    if(p.inSlug) return '#9aff8a';
    const w = WEAPONS[p.weapon];
    return (w && w.accent) || '#7ad0ff';
  }
  function lowAmmo(p){
    const w = !p.inSlug && WEAPONS[p.weapon];
    return !!(w && p.weapon!=='pistol' && p.ammo <= w.ammo*0.2);
  }

  /* -- 8a. VITALS (top-left) ------------------------------------------- */
  function drawVitals(){
    const io = intro(0.05, -160);
    if(io.hidden) return;
    const px = 16+io.off, py = 14;
    const pw = 268, ph = 78;
    const lastLife = G.lives<=0;
    const pulse = lastLife ? 0.45+Math.abs(Math.sin(A.t*6))*0.55 : 0;
    const accent = lastLife ? '#ff3b4e' : '#ff6a78';

    g.save();
    g.globalAlpha = io.a;
    panel(px,py,pw,ph, accent, {
      title: tr('hud.vitals'), side:'left',
      glow: lastLife ? pulse : 0.25,
      stripes: lastLife ? {speed:34, color:'#ff3b4e'} : null
    });

    // hearts
    const hs = 2;                       // sprite scale
    const hw = spriteW('heart',hs)+7;
    const hx = px+14, hy = py+13;
    const shown = clamp(G.lives,0,5);
    for(let i=0;i<5;i++){
      const on = i<shown;
      const beat = on ? 1+Math.max(0, Math.sin(A.t*3.1-i*0.25))*0.06 : 1;
      let s = beat;
      let alpha = 1;
      if(on && i===shown-1 && A.heartPop>0) s *= 1+A.heartPop*0.55;
      if(lastLife) alpha = 0.35+Math.abs(Math.sin(A.t*7))*0.65;
      const cx = hx+i*hw+spriteW('heart',hs)/2, cy = hy+spriteH('heart',hs)/2;
      if(on){
        blitEx('heart', cx, cy, hs, {sx:s, sy:s, alpha:alpha});
        if(i===shown-1 && A.heartPop>0)
          blitEx('heart', cx, cy, hs, {sx:s*1.5, sy:s*1.5, alpha:A.heartPop*0.5, variant:'R:#ffffff,H:#ffffff,O:none'});
      } else {
        blitEx('heart', cx, cy, hs, {alpha:0.22, variant:'R:#33404d,H:#48586a,O:#0a1017'});
      }
    }
    // breaking-heart ghosts
    for(let i=0;i<A.heartGhosts.length;i++){
      const gh = A.heartGhosts[i];
      const cx = hx+gh.i*hw+spriteW('heart',hs)/2, cy = hy+spriteH('heart',hs)/2;
      blitEx('heart', cx, cy-gh.t*26, hs, {
        alpha: clamp(gh.t*1.4,0,1)*0.85, sx:1+(1-gh.t)*0.8, sy:1+(1-gh.t)*0.8,
        rot: (1-gh.t)*0.9, variant:'R:#ff8080,H:#ffffff'
      });
    }
    // lives numeral (also covers lives > 5)
    text('x'+Math.max(0,G.lives), px+pw-16, py+27, 12, G.lives<=0?'#ff6a78':'#ffd0d4', 'right');
    R(px+pw-58, py+14, 1, 16, 'rgba(255,255,255,0.10)');

    // coin -> life pips
    const per = Math.max(1,G.COINS_PER_LIFE);
    const pipX = px+14, pipY = py+42, pipW = 15, pipH = 9;
    const maxPips = Math.min(per, 12);
    text(tr('hud.lifeIn'), pipX, py+70, 8, '#7d8ea0');
    for(let i=0;i<maxPips;i++){
      const filled = (G.coins%per) > i;
      const justFilled = (G.coins%per)===i+1 && A.coinPop>0;
      const x = pipX+i*(pipW+2);
      R(x+1,pipY+2,pipW,pipH,'rgba(0,0,0,0.6)');
      R(x,pipY,pipW,pipH, filled?'#ffc31f':'rgba(70,80,95,0.5)');
      if(filled){
        R(x,pipY,pipW,2,'#ffe98a');
        R(x,pipY+pipH-2,pipW,2,'rgba(120,70,10,0.7)');
      }
      if(justFilled){
        g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=A.coinPop;
        R(x-2,pipY-2,pipW+4,pipH+4,'#fff2b8'); g.restore();
      }
      R(x,pipY,1,pipH,'rgba(0,0,0,0.55)');
    }
    // coin fraction + spinning coin
    const cstr = (G.coins%per)+'/'+per;
    const cx2 = pipX+maxPips*(pipW+2)+16;
    const spin = Math.cos(A.coinSpin);
    blitEx('coin', cx2, pipY+pipH/2, 2, {
      sx: Math.max(0.12,Math.abs(spin)),
      variant: spin<0 ? 'Y:#c8951a,H:#ffd77a,G:#7a520f' : ''
    });
    text(cstr, cx2+13, pipY+pipH-1, 9, '#ffd98a');
    g.restore();
  }

  /* -- 8b. SCORE + BANK (top-right) ------------------------------------ */
  function drawScorePanel(){
    const io = intro(0.15, 170);
    if(io.hidden) return;
    const pw = 250, ph = 78;
    const px = VW-16-pw+io.off, py = 14;
    const survival = G.mode==='survival';
    const accent = survival ? '#ffae42' : '#ffc31f';

    g.save();
    g.globalAlpha = io.a;
    panel(px,py,pw,ph, accent, {
      title: survival ? tr('hud.bank') : tr('hud.score'),
      side:'right', glow:0.25
    });

    const spin = Math.cos(A.coinSpin*0.7);
    const coinVariant = spin<0 ? 'Y:#c8951a,H:#ffd77a,G:#7a520f' : '';

    if(!survival){
      // rank star + score odometer
      const pop = 1+A.scoreFlash*0.10;
      blitEx('star5', px+24, py+27, 2, {rot:A.t*0.6, alpha:0.9});
      g.save();
      g.translate(px+pw-14, py+31);
      g.scale(pop,pop);
      odometer(A.scoreShown, 0, 0, 21, A.scoreFlash>0.15?'#ffffff':'#ffe28a', 7, 'rgba(255,220,120,0.13)');
      g.restore();
      text(tr('mission.label',{number:1}), px+36, py+34, 8, 'rgba(255,255,255,0.35)');

      // divider + bank row
      R(px+10, py+40, pw-20, 1, 'rgba(255,255,255,0.10)');
      blitEx('coin', px+22, py+58, 2, {sx:Math.max(0.12,Math.abs(spin)), variant:coinVariant});
      text(tr('hud.coinsTotal'), px+36, py+62, 8, '#9a8a55');
      odometer(A.coinsShown, px+pw-14, py+62, 12, '#ffc31f', 6, 'rgba(255,200,60,0.12)');
    } else {
      // survival: the centred cluster owns the score, so this panel banks coins
      blitEx('coin', px+24, py+28, 2, {sx:Math.max(0.12,Math.abs(spin)), variant:coinVariant});
      text(tr('hud.coinsTotal'), px+44, py+22, 8, '#9a8a55');
      odometer(A.coinsShown, px+pw-14, py+36, 18, '#ffc31f', 6, 'rgba(255,200,60,0.12)');
      R(px+10, py+46, pw-20, 1, 'rgba(255,255,255,0.10)');
      text(tr('hud.wave',{number:Math.max(1,G.wave)}), px+16, py+66, 8, '#ffae42');
      const st = 'x'+Math.max(0,G.survStreak);
      text(st, px+pw-16, py+66, 9, G.survStreak>=8?'#ff8800':'rgba(255,255,255,0.55)', 'right');
      text(tr('streak.1'), px+pw-18-Math.ceil(textW(st,9)), py+66, 7, 'rgba(255,255,255,0.32)', 'right');
    }
    g.restore();

    // combo chip under the score panel
    if(G.combo.t>0 && G.combo.n>=2){
      const pop2 = 1+A.comboPop*0.35;
      const cw = 150, chh = 26;
      const cx = VW-16-cw, cy = py+ph+12;
      g.save();
      g.globalAlpha = io.a*clamp(G.combo.t*2,0,1);
      g.translate(cx+cw, cy+chh/2); g.scale(pop2,pop2); g.translate(-(cx+cw), -(cy+chh/2));
      chip(cx,cy,cw,chh,'#5fe6ff',{active:true});
      blitEx('star', cx+16, cy+13, 2, {rot:A.t*3, alpha:0.9});
      text(tr('hud.chain',{count:G.combo.n}), cx+30, cy+17, 10, '#bcefff');
      bar(cx+8, cy+chh-5, cw-16, 2, G.combo.t/2.2, '#5fe6ff', {});
      g.restore();
    }
  }

  /* -- 8c. ARMORY DOCK (bottom-left) ----------------------------------- */
  function drawArmory(){
    const io = intro(0.28, -200);
    if(io.hidden) return;
    const p = G.player;
    const pw = 258, ph = 96;
    const px = 16+io.off, py = VH-16-ph;
    const inSlug = !!p.inSlug;
    const weapon = inSlug ? null : WEAPONS[p.weapon];
    const low = lowAmmo(p);
    const blink = low ? (Math.sin(A.t*11)*0.5+0.5) : 0;
    let accent = weaponAccentOf(p);
    if(low && blink>0.5) accent = '#ff3b4e';

    g.save();
    g.globalAlpha = io.a;
    panel(px,py,pw,ph, accent, {title: inSlug?tr('vehicle.weapon'):tr('hud.armory'), side:'left', glow:0.2+A.weaponFlash*0.8});

    // gun icon plate
    const plateX = px+12, plateY = py+12, plateW = 96, plateH = 46;
    R(plateX+2,plateY+3,plateW,plateH,'rgba(0,0,0,0.5)');
    const pg = g.createLinearGradient(plateX,plateY,plateX,plateY+plateH);
    pg.addColorStop(0,'rgba(30,48,66,0.9)'); pg.addColorStop(1,'rgba(6,12,20,0.9)');
    g.fillStyle=pg; g.fillRect(plateX,plateY,plateW,plateH);
    g.strokeStyle='rgba(0,0,0,0.85)'; g.lineWidth=2; g.strokeRect(plateX-1,plateY-1,plateW+2,plateH+2);
    g.strokeStyle=accent; g.globalAlpha=io.a*0.6; g.lineWidth=1; g.strokeRect(plateX+0.5,plateY+0.5,plateW-1,plateH-1);
    g.globalAlpha=io.a;
    // diagonal texture inside plate
    g.save(); g.beginPath(); g.rect(plateX,plateY,plateW,plateH); g.clip();
    g.globalAlpha=io.a*0.07; hazardStripes(plateX,plateY,plateW,plateH,10,accent); g.restore();

    const gscale = 2;
    const bounce = -A.weaponBounce*10;
    const gx = plateX+plateW/2-gunW(gscale)/2;
    const gy = plateY+plateH/2-gunH(gscale)/2+bounce;
    drawGun(inSlug?'cannon':p.weapon, gx, gy, gscale, accent, {flash:A.weaponFlash});

    // muzzle flash when the weapon fires
    if(A.ammoPop>0.02){
      const mf = A.ammoPop;
      const mx = gx+gunW(gscale)-5*gscale, my = gy+gunH(gscale)/2;
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = mf;
      R(mx, my-2, 6+mf*10, 4, '#ffffff');
      R(mx+2, my-4, 4+mf*6, 8, accent);
      R(mx-2, my-6, 3, 12, accent);
      g.globalAlpha = mf*0.7;
      R(mx+8, my-8, 2, 4, accent); R(mx+8, my+4, 2, 4, accent);
      g.restore();
    }

    // slot readout
    const slot = weaponList.indexOf(p.weapon);
    if(!inSlug && slot>=0)
      text((slot+1)+'/'+weaponList.length, plateX+plateW-5, plateY+plateH-4, 7, 'rgba(255,255,255,0.32)', 'right');

    // name + ammo
    const nameX = plateX+plateW+12;
    text(inSlug?tr('vehicle.weapon'):tr(weapon.nameKey), nameX, py+26, 11, accent);

    let ratio, ammoLabel, segs;
    if(inSlug){
      ratio = clamp(p.inSlug.hp/p.inSlug.maxHp,0,1);
      ammoLabel = p.inSlug.hp+'/'+p.inSlug.maxHp;
      segs = 10;
    } else if(p.weapon==='pistol'){
      ratio = 1; ammoLabel = '\u221E'; segs = 10;
    } else {
      ratio = clamp(p.ammo/weapon.ammo,0,1);
      ammoLabel = String(Math.max(0,p.ammo));
      segs = 10;
    }
    const popS = 1+A.ammoPop*0.25;
    g.save();
    g.translate(px+pw-14, py+30); g.scale(popS,popS);
    text(ammoLabel, 0, 0, 15, low&&blink>0.5?'#ff6a78':'#ffffff', 'right');
    g.restore();

    bar(nameX, py+36, pw-14-nameX+px, 9, ratio, low?'#ff3b4e':accent, {
      segments: segs, ghost: A.ammoGhost, ghostColor:'rgba(255,255,255,0.30)', blink: blink*(low?1:0)
    });

    // secondary chips row
    const chipY = py+62, chipH = 26, chipW = 74;
    const chips = [];
    chips.push({icon:'grenade', val:p.grenades, accent:'#9aff8a', active:p.grenades>0});
    chips.push({icon:'target', val:p.homingMissiles>0?p.homingMissiles:0, accent:'#c26cff', active:p.homingMissiles>0});
    chips.push({icon:'jetpack', val:p.jetpackT>0?Math.ceil(p.jetpackT):0, accent:'#ffae42', active:p.jetpackT>0});
    for(let i=0;i<chips.length;i++){
      const c = chips[i];
      const cx = px+12+i*(chipW+6);
      chip(cx, chipY, chipW, chipH, c.accent, {active:c.active});
      const bob = c.active ? Math.sin(A.t*4+i)*1.2 : 0;
      blitEx(c.icon, cx+17, chipY+chipH/2+bob, 2, {alpha:c.active?1:0.3});
      text(c.active?String(c.val):'--', cx+chipW-8, chipY+17, 10, c.active?'#ffffff':'rgba(255,255,255,0.28)', 'right');
      if(c.active && c.icon==='jetpack'){
        R(cx+3, chipY+chipH-3, Math.round((chipW-6)*clamp(p.jetpackT/8,0,1)), 2, '#ffae42');
      }
    }
    g.restore();

    // nearby pickup callout, floats above the dock
    if(G.pickups.length>0) drawPickupCallout(px, py-16, io.a);
  }

  function drawPickupCallout(px, py, alpha){
    const pk = G.pickups[0];
    const isWeapon = !!WEAPONS[pk.type];
    const accent = pk.type==='homing' ? '#c26cff' :
                   pk.type==='grenades' ? '#9aff8a' :
                   pk.type==='jetpack' ? '#ffae42' :
                   (isWeapon && WEAPONS[pk.type].accent) || '#ffe76a';
    const w = 252, h = 40, x = px, y = py-h;
    const pop = 1+A.pickupPop*0.2;
    const bob = Math.sin(A.t*4)*2;
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y+bob+h/2); g.scale(1,pop); g.translate(-x, -(y+bob+h/2));
    panel(x, y+bob, w, h, accent, {side:'left', cut:8, glow:0.5+Math.sin(A.t*6)*0.3});
    blitEx('chev', x+16, y+bob+h/2, 2, {alpha:0.55+Math.sin(A.t*8)*0.45, variant:'Y:'+accent});
    if(isWeapon) drawGun(pk.type, x+30, y+bob+h/2-gunH(1)/2, 1, accent, {});
    else blitEx(pk.type==='jetpack'?'jetpack':'grenade', x+46, y+bob+h/2, 2, {});
    const label = isWeapon ? tr(WEAPONS[pk.type].nameKey)
      : pk.type==='homing' ? tr('hud.guided',{count:10})
      : pk.type==='jetpack' ? tr('pickup.jetpack')
      : tr('hud.grenade',{count:6});
    text(label, x+68, y+bob+19, 10, accent);
    text(tr('hud.pickup'), x+68, y+bob+32, 7, 'rgba(255,255,255,0.45)');
    // key hint
    keyCap('E', x+w-34, y+bob+11, 22, 18, accent);
    g.restore();
  }

  function keyCap(label, x, y, w, h, accent){
    R(x+1,y+2,w,h,'rgba(0,0,0,0.6)');
    const grad = g.createLinearGradient(x,y,x,y+h);
    grad.addColorStop(0,'#e8eef5'); grad.addColorStop(1,'#98a8ba');
    g.fillStyle=grad; g.fillRect(x,y,w,h);
    R(x,y,w,2,'#ffffff');
    g.strokeStyle='rgba(0,0,0,0.85)'; g.lineWidth=2; g.strokeRect(x-0.5,y-0.5,w+1,h+1);
    text(label, x+w/2, y+h-5, 9, '#141c26', 'center');
  }

  /* -- 8d. COMPANION (bottom-right) ------------------------------------ */
  function drawCompanion(){
    if(!G.companionActive) return;
    const io = intro(0.4, 170);
    if(io.hidden) return;
    const pw = 214, ph = 58;
    const px = VW-16-pw+io.off, py = VH-16-ph;
    const remain = Math.max(0, G.companionT);
    const ratio = clamp(remain/G.companionMax,0,1);
    const low = ratio<0.25;
    const accent = low && Math.sin(A.t*10)>0 ? '#ff6a78' : '#c26cff';
    g.save();
    g.globalAlpha = io.a;
    panel(px,py,pw,ph, accent, {title: tr('hud.support'), side:'right', glow:0.25});
    // portrait
    const portX = px+12, portY = py+9, ps = 40;
    R(portX+2,portY+3,ps,ps,'rgba(0,0,0,0.5)');
    R(portX,portY,ps,ps,'rgba(40,20,70,0.95)');
    g.strokeStyle='rgba(0,0,0,0.85)'; g.lineWidth=2; g.strokeRect(portX-1,portY-1,ps+2,ps+2);
    g.strokeStyle=accent; g.lineWidth=1; g.globalAlpha=io.a*0.7; g.strokeRect(portX+0.5,portY+0.5,ps-1,ps-1);
    g.globalAlpha=io.a;
    const bob = Math.sin(A.t*3)*1.5;
    blitEx('cat', portX+ps/2, portY+ps/2+bob, 3, {});
    // scanline over portrait
    g.save(); g.globalAlpha=io.a*0.35; g.fillStyle=scanPattern(); g.fillRect(portX,portY,ps,ps); g.restore();

    text('MARQUIS', portX+ps+10, py+24, 10, '#e6d2ff');
    text(Math.ceil(remain)+'s', px+pw-12, py+24, 10, low?'#ff9aa5':'#ffffff', 'right');
    bar(portX+ps+10, py+32, pw-(ps+34), 8, ratio, accent, {segments:12});
    const st = tr('hud.online');
    text(st, portX+ps+10, py+50, 7, 'rgba(230,210,255,0.5)');
    // heartbeat dot
    const dotA = 0.4+Math.abs(Math.sin(A.t*4))*0.6;
    g.globalAlpha = io.a*dotA; R(px+pw-16, py+44, 5, 5, '#7dff9a'); g.globalAlpha=io.a;
    g.restore();
  }

  /* -- 8e. BOSS BAR (bottom-center) ------------------------------------ */
  function drawBossBar(){
    if(!G.boss || G.boss.state==='enter') return;
    const b = G.boss;
    const pw = 404, ph = 52;
    const px = Math.round((VW-pw)/2), py = VH-16-ph;
    const ratio = clamp(b.hp/b.maxHp,0,1);
    const crit = ratio<0.35;
    const accent = crit ? '#ff2f58' : '#ff6845';
    g.save();
    panel(px,py,pw,ph, accent, {
      title: tr('hud.threat'), side:'top', cut:12,
      glow: 0.3+(crit?Math.abs(Math.sin(A.t*7))*0.7:0)+A.bossHit*0.8,
      stripes: {speed: crit?70:26, color: accent}
    });
    blitEx('skull', px+24, py+26, 2, {alpha:0.95, glow:A.bossHit});
    text(tr(b.nameKey||'boss.name'), px+42, py+22, 11, '#ffd0c0');
    // hp readout + phase pips (kept clear of each other)
    const hpStr = Math.max(0,Math.round(b.hp))+' / '+b.maxHp;
    const hpW = Math.ceil(textW(hpStr,8));
    text(hpStr, px+pw-16, py+23, 8, 'rgba(255,255,255,0.6)', 'right');
    const phases = 3;
    const pipRight = px+pw-16-hpW-14;
    for(let i=0;i<phases;i++){
      const on = ratio > i/phases;
      blitEx('core', pipRight-(phases-i)*13, py+19, 1, {
        alpha: on?1:0.22,
        variant: on ? '' : 'A:#5a6474,W:#6f7a8c,C:#8b95a6'
      });
    }
    bar(px+42, py+28, pw-56, 12, ratio, accent, {
      segments: 20, ghost: A.bossGhost, ghostColor:'rgba(255,220,190,0.55)',
      blink: A.bossHit
    });
    g.restore();
  }

  /* -- 8f. SURVIVAL CLUSTER (top-center) ------------------------------- */
  function drawSurvivalCluster(){
    if(G.mode!=='survival') return;
    const cx = VW/2;

    // danger edges
    if(G.survEdgeGlow>0){
      g.save();
      g.globalAlpha = G.survEdgeGlow*(0.65+Math.sin(A.t*5)*0.2);
      const ew = 26;
      let grad = g.createLinearGradient(0,0,ew,0);
      grad.addColorStop(0,'rgba(255,68,0,0.95)'); grad.addColorStop(1,'rgba(255,68,0,0)');
      g.fillStyle=grad; g.fillRect(0,0,ew,VH);
      grad = g.createLinearGradient(VW,0,VW-ew,0);
      grad.addColorStop(0,'rgba(255,68,0,0.95)'); grad.addColorStop(1,'rgba(255,68,0,0)');
      g.fillStyle=grad; g.fillRect(VW-ew,0,ew,VH);
      // pixel teeth
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha *= 0.55;
      for(let y=0;y<VH;y+=16){
        const w = 4+((y/16|0)%3)*3;
        R(0,y,w,10,'#ff7a2f'); R(VW-w,y+6,w,10,'#ff7a2f');
      }
      g.restore();
    }

    // wave clear shockwave
    if(G.survWaveClearT>0){
      const t = 1-clamp(G.survWaveClearT,0,1);
      g.save();
      g.globalCompositeOperation='lighter';
      g.globalAlpha = (1-t)*0.55;
      g.strokeStyle='#ffd24a'; g.lineWidth=4*(1-t)+1;
      g.beginPath(); g.arc(cx,VH/2,t*560,0,Math.PI*2); g.stroke();
      g.globalAlpha=(1-t)*0.3;
      g.strokeStyle='#ff7a2f'; g.lineWidth=2;
      g.beginPath(); g.arc(cx,VH/2,t*470,0,Math.PI*2); g.stroke();
      g.restore();
    }

    // centered score cluster
    const io = intro(0.2, -40);
    g.save();
    g.globalAlpha = io.a;
    const clW = 300, clX = cx-clW/2, clY = 10+io.off;
    panel(clX, clY, clW, 62, '#ffae42', {side:'top', cut:14, glow:0.25+G.survScorePulse*0.6});
    const pop = 1+G.survScorePulse*0.12;
    g.save();
    g.translate(cx+92, clY+34); g.scale(pop,pop);
    odometer(A.scoreShown, 0, 0, 26, G.survScorePulse>0.2?'#ffffff':'#ffe28a', 7, 'rgba(255,220,120,0.12)');
    g.restore();
    blitEx('star5', clX+22, clY+28, 2, {rot:-A.t*0.8});
    text(tr('hud.wave',{number:Math.max(1,G.wave)}), clX+38, clY+22, 9, '#ffae42');
    // coin bar
    const per = Math.max(1,G.COINS_PER_LIFE);
    bar(clX+38, clY+44, clW-56, 7, (G.coins%per)/per, '#ffc31f', {segments:per});
    text((G.coins%per)+'/'+per, clX+clW-16, clY+58, 7, 'rgba(255,210,120,0.75)', 'right');
    g.restore();

    // streak
    if(G.survStreak>=3 && G.survStreakT>0){
      const tiers = [
        {n:20, key:'streak.5', c:'#5fe6ff'},
        {n:16, key:'streak.4', c:'#ff6cf0'},
        {n:12, key:'streak.3', c:'#ff4444'},
        {n:8,  key:'streak.2', c:'#ff8800'},
        {n:3,  key:'streak.1', c:'#ffd24a'}
      ];
      let tier = tiers[tiers.length-1];
      for(let i=0;i<tiers.length;i++) if(G.survStreak>=tiers[i].n){ tier=tiers[i]; break; }
      const a = clamp(G.survStreakT/0.8,0,1);
      const s = 1+A.streakPop*0.5;
      g.save();
      g.globalAlpha = a;
      g.translate(cx, 104); g.scale(s,s);
      const label = tr(tier.key);
      const wdt = textW(label+'  x'+G.survStreak, 15);
      g.globalAlpha = a*0.55;
      R(-wdt/2-16, -16, wdt+32, 24, 'rgba(4,8,14,0.85)');
      R(-wdt/2-16, -16, wdt+32, 2, tier.c);
      R(-wdt/2-16, 6, wdt+32, 2, tier.c);
      g.globalAlpha = a;
      text(label+'  x'+G.survStreak, 0, 0, 15, tier.c, 'center');
      blitEx('bolt', -wdt/2-26, -5, 2, {alpha:a, sx:1+Math.sin(A.t*9)*0.12, sy:1+Math.sin(A.t*9)*0.12});
      blitEx('bolt', wdt/2+26, -5, 2, {alpha:a, sx:-(1+Math.sin(A.t*9+1)*0.12), sy:1+Math.sin(A.t*9+1)*0.12});
      g.restore();
    }

    // wave banner slam
    if(G.waveBanner>0){
      const life = 2.5;
      const age = life-G.waveBanner;
      const inT = clamp(age/0.28,0,1);
      const outA = G.waveBanner<0.45 ? G.waveBanner/0.45 : 1;
      const scale = lerp(2.6, 1, easeOutCubic(inT));
      const shake = inT>=1 ? 0 : 0;
      const slamJolt = (age>0.28 && age<0.42) ? Math.sin((age-0.28)*90)*3 : 0;
      g.save();
      g.globalAlpha = outA;
      g.translate(VW/2, VH/2-64+slamJolt);
      // backing bars
      g.save();
      g.globalAlpha = outA*0.88;
      R(-VW/2, -36, VW, 70, 'rgba(4,8,14,0.78)');
      R(-VW/2, -36, VW, 3, G.isBossWave?'#ff2f58':'#ffae42');
      R(-VW/2, 31, VW, 3, G.isBossWave?'#ff2f58':'#ffae42');
      g.globalAlpha = outA*0.18;
      hazardStripes(-VW/2,-36,VW,70, G.isBossWave?60:24, G.isBossWave?'#ff2f58':'#ffae42');
      g.restore();
      g.scale(scale,scale);
      text(tr('hud.wave',{number:Math.max(1,G.wave)}), 0, 10, 44, G.isBossWave?'#ff4444':'#ffd24a', 'center');
      g.restore();
      if(G.isBossWave){
        g.save(); g.globalAlpha=outA;
        text(tr('hud.bossWave'), VW/2, VH/2-8, 16, '#ff2f58', 'center');
        g.restore();
      }
      // shock rings on slam
      if(age>0.28 && age<0.9){
        const rt = (age-0.28)/0.62;
        g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=(1-rt)*0.5;
        g.strokeStyle=G.isBossWave?'#ff2f58':'#ffd24a'; g.lineWidth=3;
        g.beginPath(); g.ellipse(VW/2, VH/2-64, rt*420, rt*90, 0, 0, Math.PI*2); g.stroke();
        g.restore();
      }
    } else if(G.waveBreakT>0 && G.wave>0){
      const a = 0.6+Math.abs(Math.sin(A.t*4))*0.4;
      g.save(); g.globalAlpha=a;
      text(tr('hud.getReady'), VW/2, VH/2-60, 20, '#ffffff','center');
      g.restore();
    }
  }

  /* -- 8g. CHAT BUBBLE (typewriter) ------------------------------------ */
  function drawChat(){
    if(!G.survChatMsg) return;
    const isE = G.survChatSide==='enemy';
    const accent = isE ? '#ff5c50' : '#5fe6ff';
    const age = 10-G.survChatT;
    const fi = clamp(age*4,0,1);
    const fo = G.survChatT<1.2 ? G.survChatT/1.2 : 1;
    const alpha = clamp(fi*fo,0,1);
    const bw = 340, bh = 56, bx = 16, by = 108;
    const slide = (1-easeOutCubic(fi))*-40;
    g.save();
    g.globalAlpha = alpha;
    g.translate(slide,0);
    panel(bx,by,bw,bh, accent, {side:'left', cut:9, glow:0.25});
    // portrait
    const ps = 40, px = bx+10, py = by+8;
    R(px,py,ps,ps, isE?'rgba(70,16,16,0.95)':'rgba(16,26,70,0.95)');
    g.strokeStyle='rgba(0,0,0,0.85)'; g.lineWidth=2; g.strokeRect(px-1,py-1,ps+2,ps+2);
    blitEx(isE?'skull':'star5', px+ps/2, py+ps/2, 3, {alpha:0.9});
    g.save(); g.globalAlpha=alpha*0.4; g.fillStyle=scanPattern(); g.fillRect(px,py,ps,ps); g.restore();
    R(px,py,2,ps, isE?'#ff3158':'#00eaff');
    // name
    text(tr(isE?'dialogue.enemyName':'dialogue.heroName'), px+ps+10, by+20, 8, '#fff0a8');
    // typewriter body
    const full = G.survChatMsg;
    const shown = full.slice(0, Math.floor(A.chatT*34));
    text(shown, px+ps+10, by+40, 9, '#ffffff');
    if(shown.length<full.length && Math.sin(A.t*18)>0){
      const w = textW(shown,9);
      R(px+ps+11+w, by+32, 5, 9, '#ffffff');
    }
    g.restore();
  }

  /* -- 8h. BOSS INTRO CARD --------------------------------------------- */
  function drawBossCard(){
    if(!(G.bossCardT>0 && G.boss)) return;
    const life = 3.2;
    const age = life-G.bossCardT;
    const inA = clamp(age*3,0,1);
    const outA = G.bossCardT<0.5 ? G.bossCardT/0.5 : 1;
    const a = inA*outA;
    g.save();
    g.globalAlpha = a;
    // push the live HUD back
    g.fillStyle = 'rgba(3,5,10,0.62)'; g.fillRect(0,0,VW,VH);
    // letterbox
    R(0,0,VW,58,'rgba(2,4,8,0.96)');
    R(0,VH-58,VW,58,'rgba(2,4,8,0.96)');
    g.save(); g.globalAlpha=a*0.35;
    hazardStripes(0,50,VW,8,60,'#ff2f58');
    hazardStripes(0,VH-58,VW,8,-60,'#ff2f58');
    g.restore();
    R(0,58,VW,2,'#ff2f58'); R(0,VH-60,VW,2,'#ff2f58');

    // warning
    const wob = Math.sin(A.t*8)*0.5+0.5;
    g.save(); g.globalAlpha = a*(0.55+wob*0.45);
    text(tr('boss.warning'), VW/2, 34, 13, '#ff8a72', 'center');
    g.restore();

    // name with glitch
    const glitch = (Math.sin(A.t*20)>0.86) ? (Math.random()*4-2) : 0;
    const nm = tr(G.boss.nameKey||'boss.name');
    g.save();
    g.globalAlpha = a*0.5;
    text(nm, VW/2+glitch+3, 132, 30, '#ff2f58', 'center');
    text(nm, VW/2-glitch-3, 132, 30, '#5fe6ff', 'center');
    g.restore();
    text(nm, VW/2, 132, 30, '#ffffff', 'center');
    blitEx('skull', VW/2-textW(nm,30)/2-34, 122, 3, {alpha:a});
    blitEx('skull', VW/2+textW(nm,30)/2+34, 122, 3, {alpha:a});

    // taunt, typed
    const qi = clamp(Math.floor(age/0.8)+1, 1, 4);
    const taunt = tr('boss.taunt'+qi);
    const typed = taunt.slice(0, Math.floor((age%0.8)*46));
    text(typed, VW/2, 172, 11, '#ffe4bd', 'center');
    g.restore();
  }

  /* -- 8i. STATUS STRIP (god mode etc.) -------------------------------- */
  function drawStatusStrip(){
    const items = [];
    if(G.godMode) items.push({icon:'shield', label:tr('hud.god'), c:'#7dff9a'});
    if(G.player.jetpackT>0) items.push({icon:'jetpack', label:tr('pickup.jetpack'), c:'#ffae42'});
    if(!items.length) return;
    let y = (G.combo.t>0 && G.combo.n>=2) ? 146 : 108;
    for(let i=0;i<items.length;i++){
      const it = items[i];
      const w = 38+Math.ceil(textW(it.label,9));
      const x = VW-16-w;
      const pulse = 0.75+Math.abs(Math.sin(A.t*4+i))*0.25;
      g.save(); g.globalAlpha = pulse;
      chip(x, y, w, 28, it.c, {active:true});
      blitEx(it.icon, x+18, y+14, 2, {});
      text(it.label, x+32, y+18, 9, it.c);
      g.restore();
      y += 34;
    }
  }

  /* -- 8j. MISSION TITLE (arcade boot banner) -------------------------- */
  function drawMissionBanner(){
    if(!(G.bannerT>0) || G.mode!=='arcade') return;
    if(G.bossCardT>0 || G.showTutorial || G.showHelp) return;
    const life = 4;
    const age = life-G.bannerT;
    const inT = clamp(age/0.5,0,1);
    const outA = G.bannerT<0.8 ? G.bannerT/0.8 : 1;
    const slide = (1-easeOutCubic(inT))*80;
    g.save();
    g.globalAlpha = outA*0.95;
    const w = 340, h = 62, x = VW/2-w/2+slide, y = 150;
    panel(x,y,w,h,'#ffc31f',{side:'left', cut:12, glow:0.3});
    text(tr('mission.label',{number:1}), x+18, y+24, 9, 'rgba(255,255,255,0.5)');
    text(tr('mission.name'), x+18, y+48, 15, '#ffd24a');
    const dots = Math.floor(A.t*3)%4;
    text('>'.repeat(1+dots), x+w-18, y+48, 12, '#ff7a2f', 'right');
    g.restore();
  }

  /* -- 8k. DAMAGE / SCREEN FX ------------------------------------------ */
  function drawScreenFX(){
    if(G.hurtFlash>0){
      const k = clamp(G.hurtFlash,0,1.5);
      g.save();
      g.globalAlpha = Math.min(0.44, k*0.44);
      const vg = g.createRadialGradient(VW/2,VH/2,VH*0.26,VW/2,VH/2,VH*0.78);
      vg.addColorStop(0,'rgba(180,20,10,0)');
      vg.addColorStop(1,'rgba(190,16,10,1)');
      g.fillStyle=vg; g.fillRect(0,0,VW,VH);
      // pixel blood specks along the border
      g.globalAlpha = Math.min(0.6, k*0.6);
      for(let i=0;i<26;i++){
        const s = 3+((i*7)%4)*3;
        const t = (i*137)%1000/1000;
        if(i%2) R(t*VW, i%4===0?2:VH-2-s, s, s, '#c4121f');
        else R(i%4===0?2:VW-2-s, t*VH, s, s, '#c4121f');
      }
      g.restore();
    }
    if(G.lives<=0){
      const p = 0.35+Math.abs(Math.sin(A.t*6))*0.65;
      g.save();
      g.globalAlpha = p*0.35;
      const vg = g.createRadialGradient(VW/2,VH/2,VH*0.35,VW/2,VH/2,VH*0.85);
      vg.addColorStop(0,'rgba(255,20,30,0)');
      vg.addColorStop(1,'rgba(255,20,30,1)');
      g.fillStyle=vg; g.fillRect(0,0,VW,VH);
      g.globalAlpha = p*0.9;
      g.strokeStyle='#ff2f58'; g.lineWidth=2; g.strokeRect(3,3,VW-6,VH-6);
      g.restore();
    }
    // global vignette + scanlines to unify the frame
    g.save();
    g.globalAlpha = 0.35;
    g.fillStyle = scanPattern(); g.fillRect(0,0,VW,VH);
    g.restore();
    g.save();
    const vg2 = g.createRadialGradient(VW/2,VH/2,VH*0.45,VW/2,VH/2,VH*1.05);
    vg2.addColorStop(0,'rgba(0,0,0,0)');
    vg2.addColorStop(1,'rgba(0,0,0,0.55)');
    g.fillStyle=vg2; g.fillRect(0,0,VW,VH);
    g.restore();
  }

  /* --------------------------------------------------------- HUD ROOT */
  function drawHUD(){
    drawSurvivalCluster();
    drawVitals();
    drawScorePanel();
    drawArmory();
    drawCompanion();
    drawBossBar();
    drawStatusStrip();
    drawChat();
    drawMissionBanner();
    drawBossCard();
  }

  /* -------------------------------------------------------- 9. overlays */
  function drawMiniTutorial(){
    if(!G.showTutorial) return;
    const t = G.tutorial;
    if(!t) return;
    const m = t.mini;
    const cx = VW/2, cy = VH/2;
    const stepLabels = [
      { label:'MOVE RIGHT',    key1:'\u2192', key2:'D' },
      { label:'MOVE LEFT',     key1:'\u2190', key2:'A' },
      { label:'JUMP',          key1:'SPACE',  key2:'' },
      { label:'DOUBLE JUMP',   key1:'SPACE',  key2:'', sub:'AGAIN MID-AIR' },
      { label:'FIRE',          key1:'J',      key2:'Z' },
      { label:'DIAGONAL FIRE', key1:'\u2191', key2:'J', combo:true, sub:'HOLD UP + DIRECTION' },
      { label:'GRENADE',       key1:'L',      key2:'X' },
      { label:'SLIDE / DASH',  key1:'H',      key2:'', sub:'INVINCIBLE DURING SLIDE' },
      { label:'CYCLE WEAPON',  key1:'I',      key2:'', sub:'SWITCHES COLLECTED WEAPONS' },
    ];

    // dim backdrop
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = '#03060c'; g.fillRect(0,0,VW,VH);
    g.restore();

    if(t.coinMsgT>0 && m.finished){
      const w = 380, h = 116;
      panel(cx-w/2, cy-h/2, w, h, '#ffc31f', {side:'left', cut:12, glow:0.4});
      const spin = Math.cos(A.coinSpin);
      blitEx('coin', cx-w/2+34, cy-16, 3, {sx:Math.max(0.12,Math.abs(spin))});
      text('COINS = EXTRA LIFE', cx, cy-8, 15, '#ffd24a', 'center');
      text('Collect '+G.COINS_PER_LIFE+' coins per life', cx, cy+26, 10, '#ffffff', 'center');
      blitEx('heart', cx+w/2-34, cy-16, 3, {sx:1+Math.sin(A.t*4)*0.06, sy:1+Math.sin(A.t*4)*0.06});
      return;
    }

    // splash burst
    if(m.splashT>0){
      const p = 1-m.splashT/0.55;
      const alpha = Math.max(0,1-p);
      const r = 16+p*80;
      g.save();
      g.globalCompositeOperation='lighter';
      g.globalAlpha = alpha*0.85;
      g.strokeStyle='#ffd74a'; g.lineWidth=3;
      g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.stroke();
      g.globalAlpha = alpha*0.55;
      g.strokeStyle='#7df9ff'; g.lineWidth=2;
      g.beginPath(); g.arc(cx,cy,r*0.66,0,Math.PI*2); g.stroke();
      g.globalAlpha = alpha*0.9;
      g.strokeStyle='#ffe45f'; g.lineWidth=2;
      g.beginPath();
      for(let i=0;i<8;i++){
        const ang = (i/8)*Math.PI*2+p*0.8;
        const r1 = r*0.5, r2 = r*(0.78+p*0.3);
        g.moveTo(cx+Math.cos(ang)*r1, cy+Math.sin(ang)*r1);
        g.lineTo(cx+Math.cos(ang)*r2, cy+Math.sin(ang)*r2);
      }
      g.stroke();
      g.restore();
    }

    const panelW = 420, panelH = 176;
    panel(cx-panelW/2, cy-panelH/2-6, panelW, panelH, '#ffc31f', {
      side:'left', cut:14, title:'TRAINING', glow:0.25
    });

    if(m.step < stepLabels.length){
      const s = stepLabels[m.step];
      const flash = Math.sin(A.t*8)>0;

      text(s.label, cx, cy-38, 22, '#ffd24a', 'center');
      if(s.sub) text(s.sub, cx, cy-18, 10, '#aef4ff', 'center');

      const btnY = cy+2;
      const drawKey = function(key, xOff, isSpace){
        const img = isSpace ? keyKeyboardSpaceImg : keyKeyboardImg;
        const baseW = img.naturalWidth || (isSpace?64:32);
        const imgH = img.naturalHeight || 32;
        g.font = 'bold 14px '+FONT;
        g.textAlign = 'center';
        const tw = g.measureText(key).width;
        const iw = Math.max(baseW, tw+20);
        const bob = flash ? -1 : 0;
        g.fillStyle='rgba(0,0,0,0.45)';
        g.fillRect(xOff-iw/2+cx, btnY+2, iw, imgH);
        if(img.naturalWidth>0){
          g.drawImage(img, xOff-baseW/2+cx, btnY+bob, baseW, imgH);
        } else {
          keyCap(key, xOff-iw/2+cx, btnY+bob, iw, imgH, '#ffc31f');
          return;
        }
        g.fillStyle='#1a1408';
        g.font = 'bold 14px '+FONT; g.textAlign='center';
        g.fillText(key, xOff+cx, btnY+22+bob);
      };
      if(s.combo){
        drawKey(s.key1,-44, s.key1==='SPACE');
        text('+', cx, btnY+22, 14, '#ffffff', 'center');
        drawKey(s.key2, 44, false);
      } else if(s.key2){
        drawKey(s.key1,-38, s.key1==='SPACE');
        text('OR', cx, btnY+22, 9, '#ffffff', 'center');
        drawKey(s.key2, 38, false);
      } else {
        drawKey(s.key1, 0, s.key1==='SPACE');
      }

      // progress pips
      const dotY = cy+56;
      const n = stepLabels.length;
      for(let i=0;i<n;i++){
        const x = cx-(n-1)*13+i*26;
        const done = i<m.step, cur = i===m.step;
        R(x-5, dotY-4, 10, 8, done?'#7dff9a':(cur?'#ffd24a':'rgba(255,255,255,0.16)'));
        if(cur){ g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=0.4+Math.sin(A.t*7)*0.3;
          R(x-7,dotY-6,14,12,'#ffd24a'); g.restore(); }
      }
      text((m.step+1)+' / '+n, cx+panelW/2-18, cy+panelH/2-16, 8, 'rgba(255,255,255,0.4)', 'right');
    } else {
      const s = 1+Math.sin(A.t*4)*0.03;
      g.save();
      g.translate(cx,cy-4); g.scale(s,s);
      text('\u2605  NOW EXPLORE!  \u2605', 0, 0, 22, '#ffd24a', 'center');
      g.restore();
      text('\u2192  MOVE FORWARD  \u2192', cx, cy+34, 13, '#ffffff', 'center');
    }
  }

  function drawTankDismountPrompt(){
    if(!G.showTankDismount) return;
    const cx = VW/2, w = 300, h = 40, y = VH-124;
    const bob = Math.sin(A.t*3)*2;
    g.save();
    panel(cx-w/2, y+bob, w, h, '#5fe6ff', {side:'left', cut:10, glow:0.35});
    text('GET OUT', cx-w/2+18, y+bob+25, 10, '#aef4ff');
    keyCap('\u2193', cx+6, y+bob+11, 24, 20, '#5fe6ff');
    text('+', cx+38, y+bob+26, 10, '#ffffff', 'center');
    keyCap('JUMP', cx+52, y+bob+11, 62, 20, '#5fe6ff');
    g.restore();
  }

  function drawHelpScreen(){
    if(!G.showHelp) return;
    // background
    g.fillStyle='rgba(3,7,14,0.90)'; g.fillRect(0,0,VW,VH);
    g.save(); g.globalAlpha=0.10; hazardStripes(0,0,VW,VH,8,'#ffc31f'); g.restore();
    g.save(); g.globalAlpha=0.35; g.fillStyle=scanPattern(); g.fillRect(0,0,VW,VH); g.restore();

    text('FIELD MANUAL', VW/2, 60, 28, '#ffd24a', 'center');
    R(VW/2-190, 70, 380, 2, '#ffc31f');

    const rows = [
      ['01','MOVE','#dce8ee','WASD or arrow keys  -  H to slide',      'hold to run'],
      ['02','COMBAT','#ffffff','J fire  -  hold UP for diagonals  -  L grenade','I cycles weapons'],
      ['03','VEHICLE','#9aff8a','UP to board  -  DOWN + JUMP to dismount','armor doubles as hp'],
      ['04','SYSTEM','#aeb8c2','ESC settings  -  M mute  -  P pause',   'rebindable'],
      ['05','SPIDER-TANK','#ffb347','J 8-way cannon  -  L mortar volley','boss only'],
    ];
    for(let i=0;i<rows.length;i++){
      const y = 108+i*74;
      const x = 140, w = 680, h = 58;
      const hov = 0.5+Math.sin(A.t*2+i*0.6)*0.5;
      panel(x, y, w, h, rows[i][2], {side:'left', cut:10, alpha:0.95, glow:0.12*hov});
      text(rows[i][0], x+18, y+37, 14, '#ffb347');
      drawHelpDiagram(i, x+66, y+8);
      text(rows[i][1], x+200, y+27, 11, rows[i][2]);
      text(rows[i][3], x+200, y+45, 8, 'rgba(200,214,226,0.55)');
      text(rows[i][4], x+w-18, y+45, 7, 'rgba(255,179,71,0.5)', 'right');
      // right-side index ticks
      for(let k=0;k<3;k++) R(x+w-18-k*6, y+16, 3, 8, k<=i%3?rows[i][2]:'rgba(255,255,255,0.12)');
    }
    text('Tip: rebind controls in Settings (ESC)', VW/2, 486, 10, '#ffe28a','center');
    const blinkA = 0.5+Math.abs(Math.sin(A.t*3))*0.5;
    g.save(); g.globalAlpha=blinkA;
    text('Press ESC or click to close', VW/2, 516, 11, '#ffffff','center');
    g.restore();
  }

  function drawHelpKey(label, x, y, w){
    keyCap(label, x, y, w||28, 22, '#ffc31f');
  }

  function drawHelpDiagram(index, x, y){
    if(index===0){
      drawHelpKey('W', x+30, y, 26); drawHelpKey('A', x, y+24, 26);
      drawHelpKey('S', x+30, y+24, 26); drawHelpKey('D', x+60, y+24, 26);
    } else if(index===1){
      drawHelpKey('J', x, y+12, 28);
      drawGun('mg', x+36, y+8, 1, '#ffe76a', {});
      blitEx('round', x+86, y+22, 2, {});
    } else if(index===2){
      drawGun('cannon', x+4, y+12, 1, '#9aff8a', {});
      R(x+6, y+34, 76, 8, '#657447');
      R(x+12, y+42, 12, 5, '#28312b'); R(x+62, y+42, 12, 5, '#28312b');
    } else if(index===4){
      drawHelpKey('J', x, y+12, 28);
      blitEx('chev', x+44, y+22, 2, {});
      drawHelpKey('L', x+64, y+12, 28);
      blitEx('grenade', x+114, y+22, 2, {});
    } else {
      drawHelpKey('ESC', x, y+12, 44); drawHelpKey('M', x+52, y+12, 28);
    }
  }

  /* ------------------------------------------------- 10. desert backdrop */
  function drawBackground(){
    const t = A.t;
    const scroll = G.camX;

    // sky
    const sky = g.createLinearGradient(0,0,0,VH);
    sky.addColorStop(0,'#2b1d4a');
    sky.addColorStop(0.32,'#8c3f60');
    sky.addColorStop(0.55,'#e0724a');
    sky.addColorStop(0.72,'#f2a65a');
    sky.addColorStop(1,'#c9743a');
    g.fillStyle=sky; g.fillRect(0,0,VW,VH);

    // sun
    const sunX = VW*0.5, sunY = 262, sunR = 84;
    g.save();
    g.globalCompositeOperation='lighter';
    const glow = g.createRadialGradient(sunX,sunY,10,sunX,sunY,190);
    glow.addColorStop(0,'rgba(255,190,110,0.55)');
    glow.addColorStop(1,'rgba(255,120,60,0)');
    g.fillStyle=glow; g.fillRect(sunX-200,sunY-200,400,400);
    g.restore();
    g.save();
    g.beginPath(); g.arc(sunX,sunY,sunR,0,Math.PI*2); g.clip();
    g.fillStyle='#ffd98a'; g.fillRect(sunX-sunR,sunY-sunR,sunR*2,sunR*2);
    const sg = g.createLinearGradient(0,sunY-sunR,0,sunY+sunR);
    sg.addColorStop(0,'rgba(255,240,190,0.9)');
    sg.addColorStop(1,'rgba(255,110,60,0.9)');
    g.fillStyle=sg; g.fillRect(sunX-sunR,sunY-sunR,sunR*2,sunR*2);
    // scan bands
    g.fillStyle='rgba(180,60,40,0.35)';
    for(let i=0;i<9;i++){
      const yy = sunY+8+i*9;
      g.fillRect(sunX-sunR, yy, sunR*2, 2+i*0.5);
    }
    g.restore();

    // far mesas
    layerMesa(300, scroll*0.10, '#5c2f4a', 120, 0.55);
    layerMesa(330, scroll*0.18, '#4a2340', 90, 1.3);
    // dunes
    layerDune(352, scroll*0.30, '#8c4a3c', 26, 0.006, 0);
    layerDune(392, scroll*0.55, '#b06a3e', 22, 0.009, 1.7);
    layerDune(438, scroll*0.85, '#d8975a', 18, 0.013, 3.1);
    layerDune(486, scroll*1.25, '#efc182', 14, 0.02, 5.0);

    // sand speckle
    g.save();
    g.globalAlpha = 0.10;
    g.fillStyle = '#7a3f22';
    for(let i=0;i<90;i++){
      const sx = (i*97 + scroll*1.25)%VW;
      const sy = 460+((i*37)%70);
      g.fillRect(sx, sy, 2, 2);
    }
    g.restore();

    // blowing sand streaks
    g.save();
    g.globalAlpha = 0.14; g.fillStyle='#ffe3b8';
    for(let i=0;i<26;i++){
      const speed = 60+((i*13)%80);
      const sx = VW-((t*speed+i*137)%(VW+120));
      const sy = 300+((i*53)%210)+Math.sin(t*2+i)*6;
      g.fillRect(sx, sy, 10+((i*7)%18), 1);
    }
    g.restore();

    // birds
    g.save();
    g.globalAlpha=0.5; g.fillStyle='#2b1d2a';
    for(let i=0;i<4;i++){
      const bx = (t*(18+i*6)+i*260)%(VW+80)-40;
      const by = 88+i*22+Math.sin(t*1.4+i)*7;
      const flap = Math.sin(t*7+i*1.3)>0?0:2;
      g.fillRect(bx,by,4,2); g.fillRect(bx-4,by-2+flap,4,2); g.fillRect(bx+4,by-2+flap,4,2);
    }
    g.restore();

    // foreground silhouettes (cacti + rocks)
    const fgScroll = scroll*1.9;
    for(let i=0;i<6;i++){
      const bx = ((i*230 - fgScroll)%(VW+240)+VW+240)%(VW+240)-120;
      if(i%2===0) cactus(bx, 470, '#2a1a20');
      else rock(bx, 500, '#241419');
    }

    // heat haze band
    g.save();
    g.globalAlpha = 0.12+Math.sin(t*2)*0.03;
    const hz = g.createLinearGradient(0,420,0,VH);
    hz.addColorStop(0,'rgba(255,220,170,0)');
    hz.addColorStop(1,'rgba(255,200,140,0.7)');
    g.fillStyle=hz; g.fillRect(0,420,VW,VH-420);
    g.restore();
  }

  function layerMesa(baseY, off, color, hgt, seed){
    g.save();
    g.fillStyle=color;
    g.beginPath();
    g.moveTo(0,VH);
    for(let x=0;x<=VW;x+=8){
      const u = (x+off)*0.004+seed;
      const h = (Math.sin(u)*0.5+Math.sin(u*2.3+1.7)*0.3+Math.sin(u*0.7)*0.2);
      const step = Math.round((baseY - (h*0.5+0.5)*hgt)/6)*6;
      g.lineTo(x, step);
    }
    g.lineTo(VW,VH); g.closePath(); g.fill();
    g.restore();
  }

  function layerDune(baseY, off, color, amp, freq, seed){
    g.save();
    g.fillStyle=color;
    g.beginPath();
    g.moveTo(0,VH);
    for(let x=0;x<=VW;x+=6){
      const u = (x+off)*freq+seed;
      const y = baseY + Math.sin(u)*amp + Math.sin(u*2.7+1.3)*amp*0.4;
      g.lineTo(x, Math.round(y/3)*3);
    }
    g.lineTo(VW,VH); g.closePath(); g.fill();
    // crest highlight
    g.globalAlpha=0.22; g.fillStyle='#ffe3b8';
    for(let x=0;x<=VW;x+=6){
      const u = (x+off)*freq+seed;
      const y = baseY + Math.sin(u)*amp + Math.sin(u*2.7+1.3)*amp*0.4;
      g.fillRect(x, Math.round(y/3)*3, 6, 2);
    }
    g.restore();
  }

  function cactus(x,y,color){
    x=Math.round(x); y=Math.round(y);
    R(x,y,10,52,color);
    R(x-12,y+14,12,8,color); R(x-12,y-2,6,20,color);
    R(x+10,y+22,10,8,color); R(x+14,y+6,6,22,color);
  }
  function rock(x,y,color){
    x=Math.round(x); y=Math.round(y);
    R(x,y+10,44,14,color); R(x+6,y+2,30,10,color); R(x+14,y-4,14,8,color);
  }

  /* --------------------------------------------------- 11. update + loop */
  function update(dt){
    A.t += dt;
    A.dt = dt;
    A.boot += dt;
    G.time += dt;
    G.camX += dt*34;
    A.coinSpin += dt*2.4;

    // gameplay-ish timers
    if(G.hurtFlash>0) G.hurtFlash = Math.max(0, G.hurtFlash-dt*2.2);
    if(G.bossCardT>0) G.bossCardT = Math.max(0, G.bossCardT-dt);
    if(G.bannerT>0)   G.bannerT   = Math.max(0, G.bannerT-dt);
    if(G.combo.t>0){ G.combo.t = Math.max(0, G.combo.t-dt); if(G.combo.t===0) G.combo.n=0; }
    if(G.waveBanner>0) G.waveBanner = Math.max(0, G.waveBanner-dt);
    if(G.waveBreakT>0) G.waveBreakT = Math.max(0, G.waveBreakT-dt);
    if(G.survStreakT>0){ G.survStreakT = Math.max(0, G.survStreakT-dt); if(G.survStreakT===0) G.survStreak=0; }
    if(G.survScorePulse>0) G.survScorePulse = Math.max(0, G.survScorePulse-dt*1.6);
    if(G.survWaveClearT>0) G.survWaveClearT = Math.max(0, G.survWaveClearT-dt);
    if(G.survEdgeGlow>0 && G.mode!=='survival') G.survEdgeGlow = Math.max(0, G.survEdgeGlow-dt);
    if(G.jetpackNoticeT>0) G.jetpackNoticeT = Math.max(0, G.jetpackNoticeT-dt);
    if(G.player.jetpackT>0) G.player.jetpackT = Math.max(0, G.player.jetpackT-dt);
    if(G.companionActive) G.companionT = Math.max(0, G.companionT-dt);
    if(G.survChatT>0){ G.survChatT-=dt; if(G.survChatT<=0){ G.survChatMsg=null; G.survChatT=0; } }
    if(G.tutorial && G.tutorial.mini.splashT>0) G.tutorial.mini.splashT = Math.max(0, G.tutorial.mini.splashT-dt);
    if(G.tutorial && G.tutorial.coinMsgT>0) G.tutorial.coinMsgT = Math.max(0, G.tutorial.coinMsgT-dt);

    // ---- presentation
    // rolling score
    const diff = G.score-A.scoreShown;
    if(Math.abs(diff)>0.5){
      A.scoreShown += diff*Math.min(1, dt*6) + Math.sign(diff)*Math.min(Math.abs(diff), dt*260);
      A.scoreFlash = 1;
    } else { A.scoreShown = G.score; }
    A.scoreFlash = Math.max(0, A.scoreFlash-dt*2.4);
    A.coinsShown = damp(A.coinsShown, G.globalCoins, 8, dt);
    if(Math.abs(A.coinsShown-G.globalCoins)<0.4) A.coinsShown = G.globalCoins;

    // coins pips
    if(G.coins!==A.prevCoins){ A.coinPop = 1; A.prevCoins = G.coins; }
    A.coinPop = Math.max(0, A.coinPop-dt*2.5);

    // hearts
    if(G.lives<A.lives){
      for(let i=G.lives;i<Math.min(A.lives,5);i++) A.heartGhosts.push({i:i, t:1});
      kick(7);
    } else if(G.lives>A.lives){ A.heartPop = 1; }
    A.lives = G.lives;
    A.heartPop = Math.max(0, A.heartPop-dt*2.2);
    for(let i=A.heartGhosts.length-1;i>=0;i--){
      A.heartGhosts[i].t -= dt*1.6;
      if(A.heartGhosts[i].t<=0) A.heartGhosts.splice(i,1);
    }

    // weapon switch
    if(G.player.weapon!==A.prevWeapon){
      A.prevWeapon = G.player.weapon;
      A.weaponFlash = 1; A.weaponBounce = 1; A.ammoGhost = 1;
    }
    A.weaponFlash = Math.max(0, A.weaponFlash-dt*3);
    A.weaponBounce = Math.max(0, A.weaponBounce-dt*3.4);
    A.ammoPop = Math.max(0, A.ammoPop-dt*4.5);

    // ammo ghost
    const p = G.player;
    let ammoRatio;
    if(p.inSlug) ammoRatio = clamp(p.inSlug.hp/p.inSlug.maxHp,0,1);
    else if(p.weapon==='pistol') ammoRatio = 1;
    else ammoRatio = clamp(p.ammo/WEAPONS[p.weapon].ammo,0,1);
    if(ammoRatio<A.ammoGhost) A.ammoGhost = Math.max(ammoRatio, A.ammoGhost-dt*0.45);
    else A.ammoGhost = ammoRatio;

    // combo pop
    if(G.combo.n!==A.prevCombo){ A.comboPop = 1; A.prevCombo = G.combo.n; }
    A.comboPop = Math.max(0, A.comboPop-dt*3);

    // streak pop
    if(G.survStreak!==A.prevStreak){ A.streakPop = 1; A.prevStreak = G.survStreak; }
    A.streakPop = Math.max(0, A.streakPop-dt*2.6);

    // boss ghost bar
    if(G.boss){
      const br = clamp(G.boss.hp/G.boss.maxHp,0,1);
      if(A.prevBossHp<0){ A.bossGhost = br; A.prevBossHp = G.boss.hp; }
      if(G.boss.hp<A.prevBossHp){ A.bossHit = 1; A.prevBossHp = G.boss.hp; }
      else if(G.boss.hp>A.prevBossHp){ A.bossGhost = br; A.prevBossHp = G.boss.hp; }
      if(br<A.bossGhost) A.bossGhost = Math.max(br, A.bossGhost-dt*0.28);
      else A.bossGhost = br;
    } else { A.prevBossHp = -1; A.bossGhost = 1; }
    A.bossHit = Math.max(0, A.bossHit-dt*2.2);

    // pickup pop
    const pkKey = G.pickups.length ? G.pickups[0].type : null;
    if(pkKey!==A.prevPickup){ A.prevPickup = pkKey; A.pickupPop = pkKey?1:0; }
    A.pickupPop = Math.max(0, A.pickupPop-dt*3);

    // chat typewriter
    if(G.survChatMsg!==A.chatMsg){ A.chatMsg = G.survChatMsg; A.chatT = 0; }
    if(G.survChatMsg) A.chatT += dt;

    // hurt kick
    if(G.hurtFlash>A.hurtPrev+0.01) kick(6);
    A.hurtPrev = G.hurtFlash;

    // shake decay
    A.shake = Math.max(0, A.shake-dt*22);
  }

  let lastT = 0;
  function loop(ts){
    if(!lastT) lastT = ts||0;
    let dt = ((ts||0)-lastT)/1000;
    lastT = ts||0;
    if(!(dt>0)) dt = 1/60;
    dt = Math.min(dt, 1/20);
    A.fps = lerp(A.fps, 1/dt, 0.08);

    update(dt);

    g.setTransform(1,0,0,1,0,0);
    g.imageSmoothingEnabled = false;
    g.clearRect(0,0,VW,VH);

    const sh = A.shake;
    if(sh>0.2){
      g.save();
      g.translate(Math.round((Math.random()-0.5)*sh), Math.round((Math.random()-0.5)*sh));
    }

    drawBackground();
    if(!G.showHelp){
      drawHUD();
      drawMiniTutorial();
      drawTankDismountPrompt();
    } else {
      drawHelpScreen();
    }
    drawScreenFX();

    if(sh>0.2) g.restore();

    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------ 12. harness controls */
  function btn(id, fn){
    const el = document.getElementById(id);
    if(el) el.onclick = fn;
  }
  function reset(){
    G = makeG();
    A = makeA(G);
    window.G = G;
    weaponIdx = 0;
    const sel = document.getElementById('selMode');
    if(sel) sel.value = 'arcade';
  }

  btn('btnReset', reset);
  btn('btnHurt', ()=>{ G.hurtFlash = 1.5; kick(9); });
  btn('btnKill', ()=>{ G.lives = Math.max(0, G.lives-1); G.hurtFlash = G.lives===0?2:1.2; kick(11); });
  btn('btnLastLife', ()=>{ G.lives = 0; G.hurtFlash = 1; kick(9); });
  btn('btnGodMode', ()=>{ G.godMode = !G.godMode; });
  btn('btnBoss', ()=>{
    if(G.boss){ G.boss = null; G.bossTriggered = false; }
    else {
      G.boss = {state:'fight', hp:1000, maxHp:1000, nameKey:'boss.name'};
      G.bossTriggered = true; G.bossCardT = 3.2; kick(8);
    }
  });
  btn('btnBossHit', ()=>{
    if(!G.boss) return;
    G.boss.hp = Math.max(0, G.boss.hp-Math.round(60+Math.random()*90));
    G.score += 250; kick(4);
  });
  btn('btnCompanion', ()=>{
    G.companionActive = !G.companionActive;
    if(G.companionActive){ G.companionT = G.companionMax; }
  });
  btn('btnChat', ()=>{
    if(G.survChatMsg){ G.survChatMsg = null; G.survChatT = 0; return; }
    const enemy = Math.random()<0.5;
    G.survChatSide = enemy ? 'enemy' : 'hero';
    G.survChatMsg = enemy ? tr('boss.taunt1') : tr('surv.taunt.0');
    G.survChatT = 10;
  });
  btn('btnCombo', ()=>{ G.combo = {t:2.2, n: G.combo.n>=8 ? 2 : G.combo.n+2}; G.score += 120*G.combo.n; });
  btn('btnSurvival', ()=>{
    G.mode = 'survival';
    G.wave = Math.max(1, G.wave||5);
    G.isBossWave = false;
    G.waveBanner = 2.5; G.waveBreakT = 0;
    G.survEdgeGlow = 0.6; G.survStreak = 12; G.survStreakT = 3.5; G.survScorePulse = 1;
    G.bannerT = 0;
    const sel = document.getElementById('selMode'); if(sel) sel.value = 'survival';
  });
  btn('btnArcade', ()=>{
    G.mode = 'arcade'; G.wave = 0; G.waveBanner = 0; G.survEdgeGlow = 0;
    G.survStreak = 0; G.survStreakT = 0; G.survChatMsg = null; G.bannerT = 4;
    const sel = document.getElementById('selMode'); if(sel) sel.value = 'arcade';
  });
  btn('btnWave', ()=>{
    G.mode = 'survival';
    G.wave = (G.wave||0)+1;
    G.isBossWave = G.wave%5===0;
    G.waveBanner = 2.5;
    G.survWaveClearT = 1;
    G.survScorePulse = 1;
    G.score += 1500;
    kick(10);
    const sel = document.getElementById('selMode'); if(sel) sel.value = 'survival';
  });
  btn('btnStreak', ()=>{
    G.mode = 'survival';
    G.survStreak = G.survStreak>=20 ? 3 : G.survStreak+4;
    G.survStreakT = 3.5;
    G.score += 300; G.survScorePulse = 1;
    const sel = document.getElementById('selMode'); if(sel) sel.value = 'survival';
  });
  btn('btnPickup', ()=>{
    if(G.pickups.length>0){ G.pickups = []; return; }
    const types = ['mg','spread','rocket','flame','grenades','homing','jetpack'];
    G.pickups = [{x:G.player.x+80, y:G.player.y, type:types[Math.floor(Math.random()*types.length)], dead:false}];
  });
  btn('btnWeapon', ()=>{
    weaponIdx = (weaponIdx+1)%weaponList.length;
    G.player.weapon = weaponList[weaponIdx];
    G.player.ammo = specialAmmo(G.player.characterId, WEAPONS[G.player.weapon].ammo);
  });
  btn('btnFire', ()=>{
    const p = G.player;
    A.ammoPop = 1;
    if(p.weapon==='pistol'){ G.score += 25; return; }
    const w = WEAPONS[p.weapon];
    p.ammo = Math.max(0, p.ammo-Math.max(1, Math.round(w.ammo*0.12)));
    G.score += 75;
  });
  btn('btnScore', ()=>{ G.score += 1250+Math.floor(Math.random()*3000); G.survScorePulse = 1; });
  btn('btnCoin', ()=>{
    G.coins++; G.globalCoins++;
    if(G.coins%G.COINS_PER_LIFE===0){ G.lives++; }
  });
  btn('btnJetpack', ()=>{
    G.player.jetpackT = G.player.jetpackT>0 ? 0 : 8;
    G.jetpackNoticeT = 3;
  });
  btn('btnSecondary', ()=>{
    const p = G.player;
    if(p.homingMissiles>0){ p.homingMissiles = 0; p.grenades = 4; }
    else { p.homingMissiles = 10; }
  });
  btn('btnTank', ()=>{
    const p = G.player;
    p.inSlug = p.inSlug ? null : {hp:180, maxHp:200};
  });
  btn('btnTutorial', ()=>{
    G.showTutorial = !G.showTutorial;
    if(G.showTutorial && G.tutorial.mini.step>=9){
      G.tutorial.mini = {step:0, finished:false, splashT:0};
      G.tutorial.coinMsgT = 0;
    }
    G.showHelp = false; G.showTankDismount = false;
  });
  btn('btnTutorialStep', ()=>{
    if(!G.showTutorial) return;
    const m = G.tutorial.mini;
    m.splashT = 0.55;
    if(m.step<9){
      m.step++;
      if(m.step>=9){ m.finished = true; G.tutorial.coinMsgT = 5; }
    }
  });
  btn('btnTankDismount', ()=>{
    G.showTankDismount = !G.showTankDismount;
    G.showTutorial = false; G.showHelp = false;
  });
  btn('btnHelp', ()=>{
    G.showHelp = !G.showHelp;
    G.showTutorial = false; G.showTankDismount = false;
  });

  const selMode = document.getElementById('selMode');
  if(selMode) selMode.onchange = function(){
    const v = selMode.value;
    if(v==='survival'){
      G.mode = 'survival';
      if(!G.wave) G.wave = 1;
      G.waveBanner = 2.5; G.survEdgeGlow = 0.5; G.bannerT = 0;
    } else if(v==='tutorial'){
      G.mode = 'arcade';
      G.showTutorial = true; G.showHelp = false;
      G.tutorial.mini = {step:0, finished:false, splashT:0.55};
    } else {
      G.mode = 'arcade'; G.wave = 0; G.waveBanner = 0;
      G.survEdgeGlow = 0; G.showTutorial = false; G.bannerT = 4;
    }
  };
  const selLang = document.getElementById('selLang');
  if(selLang) selLang.onchange = function(){ LANG = selLang.value; };

  // keyboard shortcuts for the harness
  const KEYMAP = {
    'r':'btnReset','h':'btnHurt','k':'btnKill','g':'btnGodMode','b':'btnBoss','n':'btnBossHit',
    'c':'btnCompanion','t':'btnChat','x':'btnCombo','s':'btnSurvival','a':'btnArcade',
    'w':'btnWave','e':'btnStreak','p':'btnPickup','q':'btnWeapon','f':'btnFire',
    'm':'btnScore','o':'btnCoin','j':'btnJetpack','y':'btnSecondary','v':'btnTank',
    'u':'btnTutorial','i':'btnTutorialStep','d':'btnTankDismount','?':'btnHelp'
  };
  window.addEventListener('keydown', function(ev){
    if(ev.target && /input|select|textarea/i.test(ev.target.tagName)) return;
    if(ev.key==='Escape'){ const b=document.getElementById('btnHelp'); if(b&&G.showHelp) b.click(); return; }
    const id = KEYMAP[ev.key.toLowerCase()];
    if(id){
      const el = document.getElementById(id);
      if(el){ el.click(); el.classList.add('hit'); setTimeout(()=>el.classList.remove('hit'),140); }
    }
  });
  canvas.addEventListener('click', function(){ if(G.showHelp){ G.showHelp = false; } });

  // expose the art tables for tooling / inspection
  window.HUDArt = { SPR:SPR, GUNS:GUNS, GUN_W:GUN_W, GUN_H:GUN_H,
    spriteCanvas:spriteCanvas, gunCanvas:gunCanvas, gunGlow:gunGlow };

  // boot
  if(!validateSprites()) console.warn('[hud] sprite validation failed — see errors above');
  requestAnimationFrame(loop);
})();
