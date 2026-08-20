# Desert Storm HUD - Pro Edition

A completely redesigned, professional-grade HUD for a modern 2D run-and-gun pixel art game.

## 🎮 Features

### Visual Design
- **Glassmorphism panels** with animated borders and corner accents
- **Gradient backgrounds** with subtle scanline overlay
- **Glow effects** throughout for a modern sci-fi aesthetic
- **Animated screen border** with pulsing corner lights
- **Vignette effect** for cinematic feel

### Modern Icons
- **Improved pixel art** for all weapons (Pistol, M.Gun, Spread, Rocket, Flame, Grenade, Homing)
- **Detailed icons** for hearts, coins, shields, skulls, stars
- **Companion robot** with glowing eyes
- **Score gem** and jetpack icons

### Smooth Animations
- **Easing system** with multiple curves (out, inOut, outBack, outElastic, outBounce, spring)
- **Tween engine** for smooth value transitions
- **Animated bars** with ghost HP showing damage preview
- **Particle system** with glow effects
- **Screen shake** on damage and explosions
- **Floating damage/score numbers**
- **Combo scale bounce** with elastic easing
- **Weapon switch flash** with roster overlay
- **Panel slide-in** animations

### HUD Layout
- **Top-Left**: Health & Armor with segmented bars and life icons
- **Top-Right**: Weapon display with circular ammo arc and secondary weapon
- **Top-Center**: Score counter with coin progress bar
- **Combo Display**: Chain counter with timer bar
- **Pickup Notifications**: Slide-in panels for weapon/item pickups
- **Companion Panel**: Timer bar and status display
- **Boss Health Bar**: Segmented bar with percentage display
- **Boss Intro**: Dramatic card with letterboxing and taunts
- **Survival Mode**: Crosshair, wave banner, kill streak display
- **Objective Tracker**: Current wave and score
- **Compass**: Rotating directional indicator
- **Weapon Roster**: Overlay showing all weapons when switching

### Desert Background
- **Parallax mountains** with depth layers
- **Animated stars** with twinkling and sparkle effects
- **Moon** with crater details
- **Sand dunes** with subtle animation
- **Ambient particles** (dust/fireflies) with glow
- **Vignette** for atmosphere

### Enhanced Interactions
- **Screen shake** on player damage and boss attacks
- **Floating text** for damage numbers and score gains
- **Particle bursts** on all major events
- **Ghost HP bar** showing damage preview
- **Weapon switch overlay** with active weapon highlight
- **Combo bounce** animation with elastic easing
- **Boss damage feedback** with floating numbers
- **Death explosion** with massive particle effect

### Test Controls
All buttons have hover effects and active state indicators:
- **Reset**: Full state reset
- **Hurt**: Take damage with screen shake and floating numbers
- **Kill -1**: Remove a life
- **Last Life**: Set to 1 life with pulsing heart
- **Heal +1**: Restore health with floating numbers
- **God Mode**: Toggle invincibility
- **Boss**: Spawn boss (click again to damage, defeat for bonus)
- **Companion**: Toggle companion display
- **Chat**: Show dialogue box
- **Combo**: Increase combo counter with score bonus
- **Score +**: Add random score with animation
- **Survival/Arcade**: Switch game modes
- **Pickup**: Show weapon pickup notification
- **Cycle Weapon**: Switch weapons with roster overlay
- **Tutorial**: Interactive tutorial overlay
- **Help**: Field manual with key diagrams

## 🎨 Technical Highlights

### Animation System
```javascript
// Smooth value transitions
class AnimVal {
  constructor(val, speed=8)
  set(v)
  update(dt)
}

// Tween engine
tween(obj, props, duration, easeFn, onDone)

// Easing functions
ease.out, ease.inOut, ease.outBack, ease.outElastic, ease.outBounce, ease.spring
```

### Particle System
```javascript
spawnParticles(x, y, color, count, {
  speed, life, size, glow, gravity, angle, spread
})
```

### Modern Panel Rendering
```javascript
drawPanel(x, y, w, h, {
  accent, cornerCut, cornerLen, glow, borderAlpha
})
```

### Health Bars
```javascript
drawHealthBar(x, y, w, h, current, max, ghost, {
  segments, borderColor, glow
})
```

## 🚀 Usage

1. Open `index.html` in a modern browser
2. Click buttons to test different HUD states
3. Toggle between Arcade and Survival modes
4. Try the tutorial overlay
5. Spawn a boss and damage it

## 🎯 Design Principles

1. **Visual Hierarchy**: Important info is larger and more prominent
2. **Readability**: High contrast and clear typography
3. **Feedback**: Every action has visual and animated response
4. **Consistency**: Unified color scheme and design language
5. **Performance**: Optimized canvas rendering
6. **Accessibility**: Clear icons and text labels

## 📝 Notes

- Canvas size: 960×540 (16:9 aspect ratio)
- Pixel-perfect rendering with image-rendering: pixelated
- Modern fonts: Orbitron (HUD), Rajdhani (body), Press Start 2P (pixel text)
- Color scheme: Cyan (#00e5ff), Orange (#ff6b35), Gold (#ffd700), Red (#ff2d55)

## 🎮 Game Integration

This HUD is designed to be easily integrated into a 2D run-and-gun game. The modular structure allows you to:
- Extract individual components (health bar, weapon display, etc.)
- Customize colors and animations
- Add new icons and panels
- Extend the particle system
- Modify easing curves

Enjoy your enhanced HUD! 🚀
