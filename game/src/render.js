// All drawing: the autumn farm, barn and kitchen scroll past in parallax, the turkey
// and the farmer are drawn from code, and the HUD and the screens sit on top.
// Nothing here changes the world; it only paints `state`.
import { ESCAPE_DISTANCE, FIELD, FARMER, PALETTE, PLAYER, STAGES, FONT } from './config.js';
import { PX_PER_M } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const GROUND = FIELD.groundY;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const w = canvas.clientWidth || FIELD.width;
    const h = canvas.clientHeight || FIELD.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  // ---- scenery -------------------------------------------------------------
  function drawSky(distance, stageIndex) {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, GROUND + 2);
    // Low autumn sun.
    ctx.fillStyle = PALETTE.sun;
    ellipse(ctx, 1080, 110, 46, 46);
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ellipse(ctx, 1080, 110, 70, 70);
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 317 - distance * 6) % 1400 + 1400) % 1400 - 60;
      const cy = 60 + (i % 3) * 46;
      ellipse(ctx, cx, cy, 52, 18);
      ellipse(ctx, cx + 34, cy + 6, 40, 14);
      ellipse(ctx, cx - 36, cy + 8, 34, 12);
    }
    // Falling leaves.
    ctx.fillStyle = 'rgba(214, 90, 40, 0.75)';
    for (let i = 0; i < 14; i += 1) {
      const lx = ((i * 173 - distance * 26 + Math.sin(distance * 0.7 + i) * 30) % 1360 + 1360) % 1360 - 40;
      const ly = ((i * 97 + distance * 14) % 560) + 20;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(distance * 0.4 + i);
      ctx.fillRect(-4, -2, 8, 4);
      ctx.restore();
    }
    void stageIndex;
  }

  function drawHills(distance) {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND);
    for (let x = 0; x <= FIELD.width; x += 40) {
      const wx = x + distance * 10;
      ctx.lineTo(x, GROUND - 60 - Math.sin(wx * 0.008) * 34 - Math.sin(wx * 0.021) * 14);
    }
    ctx.lineTo(FIELD.width, GROUND);
    ctx.closePath();
    ctx.fill();
    // A red barn on the far hill, and autumn trees.
    const bx = ((900 - distance * 10) % 2600 + 2600) % 2600 - 700;
    ctx.fillStyle = PALETTE.barnWood;
    ctx.fillRect(bx, GROUND - 118, 150, 58);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(bx - 10, GROUND - 118);
    ctx.lineTo(bx + 75, GROUND - 158);
    ctx.lineTo(bx + 160, GROUND - 118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6e6';
    ctx.fillRect(bx + 62, GROUND - 108, 26, 30);
    for (let i = 0; i < 6; i += 1) {
      const tx = ((i * 431 - distance * 14) % 1500 + 1500) % 1500 - 110;
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(tx - 4, GROUND - 74, 8, 26);
      ctx.fillStyle = ['#c96a2e', '#d98a2e', '#b84a2e'][i % 3];
      ellipse(ctx, tx, GROUND - 88, 34, 26);
      ellipse(ctx, tx - 18, GROUND - 74, 20, 16);
      ellipse(ctx, tx + 18, GROUND - 74, 20, 16);
    }
  }

  function drawGround(distance, stageIndex) {
    if (stageIndex === 2) {
      // Kitchen: warm wall, cabinets, a big stove, hanging pans, tiled floor.
      ctx.fillStyle = PALETTE.kitchenWall;
      ctx.fillRect(0, 0, FIELD.width, GROUND);
      // Warm-lit windows on the wall.
      ctx.fillStyle = '#f7dc9a';
      for (let i = 0; i < 3; i += 1) {
        const wx = ((i * 460 - distance * PX_PER_M) % 1400 + 1400) % 1400 - 80;
        ctx.fillRect(wx, 110, 130, 150);
        ctx.fillStyle = '#8a6a3e';
        ctx.fillRect(wx + 62, 110, 6, 150);
        ctx.fillRect(wx, 182, 130, 6);
        ctx.fillStyle = '#f7dc9a';
      }
      // Wall cabinets.
      ctx.fillStyle = '#7a4a26';
      for (let i = 0; i < 4; i += 1) {
        const cx = ((i * 340 - distance * PX_PER_M) % 1400 + 1400) % 1400 - 100;
        ctx.fillRect(cx, 300, 150, 90);
        ctx.fillStyle = '#5a3418';
        ctx.fillRect(cx + 72, 300, 6, 90);
        ctx.fillStyle = '#d9c08a';
        ctx.fillRect(cx + 60, 340, 10, 6);
        ctx.fillRect(cx + 84, 340, 10, 6);
        ctx.fillStyle = '#7a4a26';
      }
      // A big stove against the wall, with a glowing oven window.
      const stoveX = ((700 - distance * PX_PER_M) % 2600 + 2600) % 2600 - 700;
      ctx.fillStyle = '#3a3f46';
      ctx.fillRect(stoveX, 420, 220, 180);
      ctx.fillStyle = '#222228';
      ctx.fillRect(stoveX + 16, 470, 188, 110);
      ctx.fillStyle = 'rgba(255, 140, 40, 0.85)';
      ctx.fillRect(stoveX + 30, 486, 160, 78);
      ctx.fillStyle = '#565d66';
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.ellipse(stoveX + 40 + i * 46, 440, 16, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Hanging pans.
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        const px = ((i * 420 + 200 - distance * PX_PER_M) % 1400 + 1400) % 1400 - 80;
        ctx.beginPath();
        ctx.moveTo(px, 300);
        ctx.lineTo(px, 330);
        ctx.stroke();
        ctx.fillStyle = '#4a4a52';
        ctx.beginPath();
        ctx.ellipse(px, 352, 26, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.kitchenFloor;
      ctx.fillRect(0, GROUND, FIELD.width, FIELD.height - GROUND);
      // Floor tiles scrolling with the world.
      ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      const tileOff = (distance * PX_PER_M) % 80;
      for (let x = -80; x < FIELD.width + 80; x += 80) {
        ctx.fillRect(x - tileOff, GROUND + 26, 76, 6);
        ctx.fillRect(x - tileOff, GROUND + 70, 76, 6);
      }
      return;
    }
    const groundColor = stageIndex === 1 ? '#9c6a34' : PALETTE.groundFarm;
    ctx.fillStyle = groundColor;
    ctx.fillRect(0, GROUND, FIELD.width, FIELD.height - GROUND);
    ctx.fillStyle = PALETTE.groundDirt;
    ctx.fillRect(0, GROUND, FIELD.width, 6);
    // Dirt speckles scrolling with the world.
    ctx.fillStyle = 'rgba(90, 55, 20, 0.5)';
    for (let i = 0; i < 40; i += 1) {
      const wx = ((i * 197 - distance * PX_PER_M) % 1360 + 1360) % 1360 - 40;
      ctx.fillRect(wx, GROUND + 18 + (i * 37) % 84, 7, 4);
    }
    // Fence posts scrolling past in the farmyard and barn.
    ctx.fillStyle = '#6b4423';
    for (let i = 0; i < 9; i += 1) {
      const fx = ((i * 180 - distance * PX_PER_M) % 1500 + 1500) % 1500 - 110;
      ctx.fillRect(fx, GROUND - 52, 8, 52);
      ctx.fillRect(fx + 8, GROUND - 48, 172, 6);
      ctx.fillRect(fx + 8, GROUND - 28, 172, 6);
    }
  }

  // ---- characters ----------------------------------------------------------
  function drawTurkey(sx, groundY, state, t) {
    const p = state.player;
    if (p.hiding) return; // tucked inside the haystack
    const ducking = p.ducking;
    const h = ducking ? PLAYER.duckHeight : PLAYER.height;
    const y = groundY - p.y - h;
    const blink = p.invuln > 0 && Math.floor(t * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    const bob = p.y === 0 ? Math.sin(state.distance * 9) * 2 : 0;
    const cx = sx + 32;
    const cy = y + h - 6 + bob;
    // Fanned tail feathers.
    const tailColors = PALETTE.turkeyTail;
    for (let i = 0; i < 5; i += 1) {
      const ang = -Math.PI / 2 + (i - 2) * 0.42;
      ctx.save();
      ctx.translate(cx - 16, cy - 8);
      ctx.rotate(ang);
      ctx.fillStyle = tailColors[i % tailColors.length];
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 240, 200, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, -44, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(ctx, cx, cy - 6, 30, 22);
    // Wing.
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy - 4, 18, 11, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Legs, mid-stride.
    ctx.strokeStyle = '#f2a93b';
    ctx.lineWidth = 4;
    const stride = p.y === 0 ? Math.sin(state.distance * 12) * 8 : 6;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 12);
    ctx.lineTo(cx - 8 + stride, groundY - p.y);
    ctx.moveTo(cx + 8, cy + 12);
    ctx.lineTo(cx + 8 - stride, groundY - p.y);
    ctx.stroke();
    // Neck and head.
    ctx.strokeStyle = PALETTE.turkeyBody;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx + 18, cy - 18);
    ctx.quadraticCurveTo(cx + 30, cy - 34, cx + 30, cy - 44);
    ctx.stroke();
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(ctx, cx + 31, cy - 48, 11, 10);
    // Beak, wattle and eye.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(cx + 40, cy - 50);
    ctx.lineTo(cx + 54, cy - 45);
    ctx.lineTo(cx + 40, cy - 43);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ellipse(ctx, cx + 38, cy - 38, 4, 7);
    ctx.fillStyle = '#1c1c1c';
    ellipse(ctx, cx + 34, cy - 51, 2.4, 2.4);
    ctx.globalAlpha = 1;
  }

  function drawFarmer(sx, state, t) {
    // The farmer runs in from the left, pitchfork in hand, always gaining when the turkey dawdles.
    const gy = GROUND;
    const run = Math.sin(t * 14) * 5;
    const cx = sx + 34;
    const cy = gy - 6;
    // Legs.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 46);
    ctx.lineTo(cx - 12 + run, gy);
    ctx.moveTo(cx + 6, cy - 46);
    ctx.lineTo(cx + 12 - run, gy);
    ctx.stroke();
    // Body: overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    rr(ctx, cx - 16, cy - 78, 32, 40, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerShirt;
    rr(ctx, cx - 17, cy - 92, 34, 22, 6);
    ctx.fill();
    // Arms reaching forward, one gripping the pitchfork.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy - 84);
    ctx.lineTo(cx + 34, cy - 66);
    ctx.moveTo(cx - 10, cy - 84);
    ctx.lineTo(cx - 26, cy - 64);
    ctx.stroke();
    // Head, nose, moustache and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(ctx, cx, cy - 102, 13, 13);
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(cx - 8, cy - 98, 16, 4);
    ctx.fillStyle = PALETTE.farmerHat;
    ellipse(ctx, cx, cy - 112, 22, 6);
    ctx.fillRect(cx - 10, cy - 126, 20, 14);
    // Pitchfork.
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 34, cy - 66);
    ctx.lineTo(cx + 52, cy - 128);
    ctx.stroke();
    ctx.strokeStyle = '#c9ced6';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + 52 + i * 6, cy - 128);
      ctx.lineTo(cx + 56 + i * 6, cy - 146);
      ctx.stroke();
    }
  }

  // ---- obstacles & pickups ---------------------------------------------------
  function drawObstacle(ob, state, t) {
    const sx = PLAYER.screenX + (ob.x - state.distance) * PX_PER_M;
    if (sx < -160 || sx > FIELD.width + 160) return;
    const w = ob.w * PX_PER_M;
    if (ob.kind === 'fence') {
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(sx, GROUND - 56, 7, 56);
      ctx.fillRect(sx + w - 7, GROUND - 56, 7, 56);
      ctx.fillRect(sx, GROUND - 52, w, 7);
      ctx.fillRect(sx, GROUND - 30, w, 7);
    } else if (ob.kind === 'haybale') {
      ctx.fillStyle = PALETTE.hay;
      rr(ctx, sx, GROUND - 72, w, 72, 14);
      ctx.fill();
      ctx.strokeStyle = '#b98d2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + 8, GROUND - 60);
      ctx.lineTo(sx + w - 8, GROUND - 60);
      ctx.moveTo(sx + 8, GROUND - 36);
      ctx.lineTo(sx + w - 8, GROUND - 36);
      ctx.stroke();
    } else if (ob.kind === 'mud') {
      ctx.fillStyle = '#5a3a1e';
      ellipse(ctx, sx + w / 2, GROUND - 4, w / 2, 10);
      ctx.fillStyle = 'rgba(120, 80, 40, 0.6)';
      ellipse(ctx, sx + w / 2 - 10, GROUND - 6, w / 4, 5);
    } else if (ob.kind === 'pumpkin') {
      ctx.fillStyle = '#d2691e';
      ellipse(ctx, sx + w / 2, GROUND - 20, w / 2, 20);
      ctx.fillStyle = '#b84a12';
      ctx.fillRect(sx + w / 2 - 3, GROUND - 46, 6, 10);
      ctx.strokeStyle = '#a34a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + w / 2 - 10, GROUND - 38);
      ctx.quadraticCurveTo(sx + w / 2, GROUND - 8, sx + w / 2 - 10, GROUND - 4);
      ctx.moveTo(sx + w / 2 + 10, GROUND - 38);
      ctx.quadraticCurveTo(sx + w / 2, GROUND - 8, sx + w / 2 + 10, GROUND - 4);
      ctx.stroke();
    } else if (ob.kind === 'crate') {
      ctx.fillStyle = '#a8763e';
      ctx.fillRect(sx, GROUND - 66, w, 66);
      ctx.strokeStyle = '#7a5426';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx + 2, GROUND - 64, w - 4, 62);
      ctx.beginPath();
      ctx.moveTo(sx + 2, GROUND - 64);
      ctx.lineTo(sx + w - 2, GROUND - 2);
      ctx.moveTo(sx + w - 2, GROUND - 64);
      ctx.lineTo(sx + 2, GROUND - 2);
      ctx.stroke();
    } else if (ob.kind === 'lantern' || ob.kind === 'pot') {
      const top = GROUND - 150;
      const bottom = GROUND - 40;
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + w / 2, GROUND - 190);
      ctx.lineTo(sx + w / 2, top);
      ctx.stroke();
      if (ob.kind === 'lantern') {
        ctx.fillStyle = '#f2c94c';
        rr(ctx, sx, top, w, bottom - top, 8);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 220, 120, 0.5)';
        ellipse(ctx, sx + w / 2, (top + bottom) / 2, w * 0.7, 26);
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(sx - 3, top - 6, w + 6, 6);
      } else {
        // A hanging cooking pot: round body, rim and lid, on a hook.
        ctx.fillStyle = '#3a3f46';
        ctx.beginPath();
        ctx.ellipse(sx + w / 2, bottom - 6, w / 2 + 6, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#565d66';
        ctx.fillRect(sx - 4, top + 4, w + 8, 8);
        ctx.fillStyle = '#7a828c';
        ctx.fillRect(sx + w / 2 - 8, top - 2, 16, 6);
        ctx.fillStyle = 'rgba(255, 120, 40, 0.55)';
        ellipse(ctx, sx + w / 2, bottom - 26, 9, 5);
      }
    } else if (ob.kind === 'oven') {
      ctx.fillStyle = '#4a4a52';
      rr(ctx, sx, GROUND - 58, w, 58, 8);
      ctx.fill();
      ctx.fillStyle = '#222228';
      rr(ctx, sx + 8, GROUND - 48, w - 16, 34, 4);
      ctx.fill();
      if (ob.warning) {
        ctx.fillStyle = 'rgba(255, 150, 40, 0.55)';
        rr(ctx, sx + 8, GROUND - 48, w - 16, 34, 4);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('!', sx + w / 2, GROUND - 66);
      } else if (ob.burning) {
        const f = Math.sin(t * 30 + ob.phase) * 4;
        for (let i = 0; i < 3; i += 1) {
          ctx.fillStyle = PALETTE.flame[i];
          ctx.beginPath();
          ctx.ellipse(sx + w / 2, GROUND - 58 - 8 - i * 9, 20 - i * 4, 18 - i * 4 + f * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(255, 120, 40, 0.25)';
        ctx.beginPath();
        ctx.ellipse(sx + w / 2, GROUND - 50, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#c9ced6';
      ctx.fillRect(sx + 6, GROUND - 58, 10, 4);
      ctx.fillRect(sx + w - 16, GROUND - 58, 10, 4);
    } else if (ob.kind === 'haystack') {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.moveTo(sx, GROUND);
      ctx.quadraticCurveTo(sx + w / 2, GROUND - 96, sx + w, GROUND);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#b98d2e';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.moveTo(sx + 10 + i * 14, GROUND - 8);
        ctx.lineTo(sx + 16 + i * 14, GROUND - 52 - (i % 2) * 12);
        ctx.stroke();
      }
      if (state.player.hiding) {
        // The haystack wiggles: something is in there.
        ctx.fillStyle = 'rgba(90, 55, 20, 0.8)';
        ctx.font = 'bold 16px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('...', sx + w / 2, GROUND - 84 + Math.sin(t * 8) * 3);
      } else {
        ctx.fillStyle = '#fff6e6';
        ctx.font = 'bold 15px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('▼ HIDE (↓)', sx + w / 2, GROUND - 102);
      }
    }
  }

  function drawPickup(pk, state, t) {
    const sx = PLAYER.screenX + (pk.x - state.distance) * PX_PER_M;
    if (sx < -40 || sx > FIELD.width + 40) return;
    const y = GROUND - pk.y + Math.sin(t * 5 + pk.x) * 3;
    if (pk.kind === 'corn') {
      ctx.fillStyle = PALETTE.corn;
      ctx.save();
      ctx.translate(sx, y);
      ctx.rotate(-0.4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a6d1e';
      for (let i = -1; i <= 1; i += 1) {
        ctx.fillRect(i * 5 - 1, -12, 2, 24);
      }
      ctx.fillStyle = '#7bc96f';
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.lineTo(-10, 26);
      ctx.lineTo(10, 26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (pk.kind === 'feather') {
      ctx.fillStyle = PALETTE.featherGold;
      ctx.save();
      ctx.translate(sx, y);
      ctx.rotate(Math.sin(t * 3 + pk.x) * 0.3);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b98d2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 20);
      ctx.stroke();
      ctx.restore();
    } else if (pk.kind === 'pie') {
      ctx.fillStyle = PALETTE.pie;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + 22, y - 6);
      ctx.lineTo(sx + 26, y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8a33c';
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + 22, y - 6);
      ctx.lineTo(sx + 20, y - 12);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawKnife(k, state) {
    const sx = PLAYER.screenX + (k.x - state.distance) * PX_PER_M;
    if (sx < -60 || sx > FIELD.width + 60) return;
    const y = GROUND - k.y;
    ctx.save();
    ctx.translate(sx, y);
    if (!k.stuck) ctx.rotate(k.spin);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(26, 0);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-14, -4, 14, 8);
    ctx.restore();
  }

  // ---- HUD & screens ---------------------------------------------------------
  function drawHud(state, muted) {
    const stage = STAGES[state.stageIndex];
    ctx.fillStyle = 'rgba(43, 29, 18, 0.82)';
    rr(ctx, 16, 14, 560, 92, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    rr(ctx, 16, 14, 560, 92, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.font = 'bold 26px ' + FONT;
    ctx.fillText('SCORE ' + Math.floor(state.score), 32, 46);
    ctx.font = '18px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(stage.name + '  ·  ' + Math.floor(state.distance) + ' m / ' + ESCAPE_DISTANCE + ' m', 32, 74);
    // Progress bar to the forest gate.
    ctx.fillStyle = 'rgba(255, 246, 230, 0.25)';
    rr(ctx, 32, 84, 300, 10, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.good;
    rr(ctx, 32, 84, 300 * Math.min(1, state.distance / ESCAPE_DISTANCE), 10, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '16px ' + FONT;
    ctx.fillText('🌲', 336, 94);
    // Lives as hearts.
    for (let i = 0; i < 3; i += 1) {
      const hx = 500 + i * 26;
      ctx.fillStyle = i < state.lives ? '#e5534b' : 'rgba(255, 246, 230, 0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, 44);
      ctx.bezierCurveTo(hx - 9, 34, hx - 16, 42, hx, 54);
      ctx.bezierCurveTo(hx + 16, 42, hx + 9, 34, hx, 44);
      ctx.fill();
    }
    // Farmer proximity bar, right side.
    ctx.fillStyle = 'rgba(43, 29, 18, 0.82)';
    rr(ctx, FIELD.width - 316, 14, 300, 92, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    rr(ctx, FIELD.width - 316, 14, 300, 92, 12);
    ctx.stroke();
    const danger = state.gap < 8;
    ctx.fillStyle = danger ? PALETTE.danger : PALETTE.text;
    ctx.font = 'bold 20px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(danger ? '⚠ FARMER CLOSE!' : 'FARMER', FIELD.width - 300, 44);
    ctx.fillStyle = 'rgba(255, 246, 230, 0.25)';
    rr(ctx, FIELD.width - 300, 56, 268, 12, 6);
    ctx.fill();
    ctx.fillStyle = danger ? PALETTE.danger : PALETTE.good;
    rr(ctx, FIELD.width - 300, 56, 268 * (state.gap / FARMER.maxGap), 12, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '14px ' + FONT;
    ctx.fillText('gap ' + Math.max(0, state.gap).toFixed(0) + ' m' + (muted ? '  ·  M: sound off' : ''), FIELD.width - 300, 90);
    // Stage banner flashes when the stage changes.
    if (state.distance < STAGES[state.stageIndex].from + 30 && state.stageIndex > 0) {
      ctx.fillStyle = 'rgba(43, 29, 18, 0.7)';
      ctx.font = 'bold 34px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(stage.name, FIELD.width / 2, 190);
    }
  }

  function drawPanel(title, lines, accent) {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(43, 29, 18, 0.94)';
    rr(ctx, 290, 130, 700, 460, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    rr(ctx, 290, 130, 700, 460, 18);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = 'bold 44px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 200);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px ' + FONT;
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2, 252 + i * 34);
    });
  }

  function drawTitle(state, best) {
    drawSky(state.distance, 0);
    drawHills(state.distance);
    drawGround(state.distance, 0);
    drawTurkey(PLAYER.screenX, GROUND, state, state.time);
    // Title card.
    ctx.fillStyle = 'rgba(43, 29, 18, 0.88)';
    rr(ctx, 240, 96, 800, 300, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    rr(ctx, 240, 96, 800, 300, 20);
    ctx.stroke();
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 62px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('TURKEY RUN', FIELD.width / 2, 172);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 28px ' + FONT;
    ctx.fillText('The Great Thanksgiving Escape', FIELD.width / 2, 214);
    ctx.font = '19px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('The farmer is coming with his carving knife. Run, jump, duck —', FIELD.width / 2, 258);
    ctx.fillText('hide in the haystacks, and reach the forest before dinner!', FIELD.width / 2, 284);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 22px ' + FONT;
    const pulse = 0.6 + Math.sin(state.time * 4) * 0.4;
    ctx.globalAlpha = pulse;
    ctx.fillText('▶  Press ENTER or click to start  ◀', FIELD.width / 2, 340);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.text;
    ctx.font = '17px ' + FONT;
    ctx.fillText('→ / ← speed up & slow down   ·   SPACE / ↑ jump   ·   ↓ duck & hide   ·   M sound', FIELD.width / 2, 372);
    if (best > 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('Best score: ' + best, FIELD.width / 2, 428);
    }
  }

  function drawForest() {
    // The forest gate: deep green pines under a soft sky, the turkey's freedom.
    const g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, '#7fb069');
    g.addColorStop(0.6, '#a8c686');
    g.addColorStop(1, '#c9dba8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, GROUND + 2);
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, 1080, 110, 40, 40);
    // Pine trees, near and far.
    for (let row = 0; row < 2; row += 1) {
      const baseY = GROUND - row * 30;
      const size = row === 0 ? 1.35 : 1.0;
      ctx.fillStyle = row === 0 ? '#2d5a2e' : '#4a7c3f';
      for (let i = 0; i < 8; i += 1) {
        const tx = ((i * 197 + row * 90) % 1400 + 1400) % 1400 - 60;
        const h = 150 * size;
        ctx.beginPath();
        ctx.moveTo(tx, baseY - h);
        ctx.lineTo(tx - 55 * size, baseY);
        ctx.lineTo(tx + 55 * size, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx, baseY - h - 40 * size);
        ctx.lineTo(tx - 40 * size, baseY - h + 50 * size);
        ctx.lineTo(tx + 40 * size, baseY - h + 50 * size);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = row === 0 ? '#2d5a2e' : '#4a7c3f';
        ctx.fillRect(tx - 6, baseY - 8, 12, 12);
      }
    }
    ctx.fillStyle = '#5a8a3f';
    ctx.fillRect(0, GROUND, FIELD.width, FIELD.height - GROUND);
    ctx.fillStyle = '#4a7c33';
    for (let i = 0; i < 30; i += 1) {
      const gx = (i * 173) % 1300;
      ctx.fillRect(gx, GROUND + 20 + (i * 29) % 80, 10, 5);
    }
  }

  function drawOver(state, best, escaped) {
    if (escaped) {
      drawForest();
      drawTurkey(1060, GROUND, state, state.time);
    } else {
      drawSky(state.distance, state.stageIndex);
      drawHills(state.distance);
      drawGround(state.distance, state.stageIndex);
      drawFarmer(80, state, state.time);
      drawTurkey(180, GROUND, state, state.time);
    }
    if (escaped) {
      drawPanel('🦃 ESCAPED!', [
        'You made it to the forest — no Thanksgiving dinner for you!',
        '',
        'Distance: ' + Math.floor(state.distance) + ' m   ·   Score: ' + Math.floor(state.score),
        'Best score: ' + best,
        '',
        'Press ENTER or click to run again',
      ], '#7bc96f');
    } else {
      drawPanel('CAUGHT!', [
        'The farmer got you... Thanksgiving dinner it is.',
        '',
        'Distance: ' + Math.floor(state.distance) + ' m   ·   Score: ' + Math.floor(state.score),
        'Best score: ' + best,
        '',
        'Press ENTER or click to try again',
      ], '#e5534b');
    }
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 48px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', FIELD.width / 2, 330);
    ctx.font = '20px ' + FONT;
    ctx.fillText('Press P or ENTER to keep running', FIELD.width / 2, 380);
  }

  function draw(state, screen, best, muted) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#11141b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    // Screen shake on a hit.
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 14 * state.shake, (Math.random() - 0.5) * 10 * state.shake);
    }
    const t = state.time;
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    drawSky(state.distance, state.stageIndex);
    drawHills(state.distance);
    drawGround(state.distance, state.stageIndex);
    // World things, behind the turkey first.
    for (const ob of state.obstacles) drawObstacle(ob, state, t);
    for (const pk of state.pickups) drawPickup(pk, state, t);
    for (const k of state.knives) drawKnife(k, state);
    // The farmer trails the turkey from the left.
    const farmerGapPx = state.gap * PX_PER_M;
    const farmerX = Math.max(24, PLAYER.screenX - farmerGapPx - 60);
    drawFarmer(farmerX, state, t);
    drawTurkey(PLAYER.screenX, GROUND, state, t);
    // Particles.
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(PLAYER.screenX + pt.x, GROUND - pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    // Hit flash.
    if (state.flash > 0) {
      ctx.fillStyle = 'rgba(229, 83, 75, ' + (state.flash * 0.5).toFixed(2) + ')';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    drawHud(state, muted);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best, state.escaped);
  }

  return { draw, resize };
}
