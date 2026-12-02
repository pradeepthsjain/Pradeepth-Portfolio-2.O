/* Gate Run: canvas FPV racer — hold to thrust, gates, battery pickups, SIGNAL LOST, best score */
import { $, AC, beep, readLS, writeLS, inField } from './utils.js';
import { termOpen } from './terminal.js';
import { egg } from './eggs.js';

export function initGame() {
  const cv = $('#game'), scr = $('#gScreen'), ctx = cv.getContext('2d');
  const W = 960, H = 540;                       // virtual resolution
  let dpr = 1;
  function size(){ dpr = Math.min(devicePixelRatio||1, 2); const r = scr.getBoundingClientRect(); cv.width = r.width*dpr; cv.height = r.height*dpr; }
  size(); addEventListener('resize', size);
  const store = { get(){ return +readLS('gaterun-best') || 0 }, set(v){ writeLS('gaterun-best', v) } };
  let best = store.get(); $('#gBest').textContent = best;

  let state = 'ready', paused = false, visible = false, hold = false;
  let drone, gates, cells, parts, score, speed, dist, nextGate, deadT, shake, t = 0;
  const far = [...Array(40)].map((_,i)=>({x:i*60, h:40+Math.random()*120, w:30+Math.random()*40}));
  const near = [...Array(24)].map((_,i)=>({x:i*110, h:60+Math.random()*160, w:50+Math.random()*60, win:Math.random()}));
  const stars = [...Array(70)].map(()=>({x:Math.random()*W, y:Math.random()*H*.55, s:Math.random()*1.5+.3}));

  function reset(){
    drone = {x:W*.24, y:H*.45, vy:0, a:0}; gates = []; cells = []; parts = [];
    score = 0; speed = 260; dist = 0; nextGate = 520; shake = 0; $('#gScore').textContent = 0;
  }
  reset();

  function addGate(){
    const gap = Math.max(128, 200 - score*3), top = 70 + Math.random()*(H - 140 - gap - 40);
    gates.push({x:W+40, top, gap, w:46, passed:false});
    if (Math.random() < .45) cells.push({x:W+40+23, y:top+gap/2 + (Math.random()-.5)*gap*.4, got:false});
  }
  function start(){ if (state !== 'play'){ reset(); state = 'play'; beep(880,.08) } }
  function crash(){
    state = 'dead'; deadT = 0; shake = 14; beep(110,.4);
    for (let i=0;i<40;i++) parts.push({x:drone.x,y:drone.y,vx:(Math.random()-.5)*500,vy:(Math.random()-.5)*500,l:1,c:Math.random()<.5?'#ff3b1f':'#ffb547'});
    if (score > best){ best = score; store.set(best); $('#gBest').textContent = best }
  }

  // input
  const down = e => { if (e.cancelable) e.preventDefault(); hold = true; if (state==='ready' || (state==='dead' && deadT>.7)) start(); AC(); };
  const up = () => hold = false;
  scr.addEventListener('pointerdown', down); addEventListener('pointerup', up); scr.addEventListener('pointerleave', up);
  addEventListener('keydown', e => {
    if (!visible || termOpen() || inField()) return;
    if (e.code === 'Space'){ e.preventDefault(); if (!e.repeat) down(e) }
    if (e.key === 'Escape' && state === 'play') paused = !paused;
  });
  addEventListener('keyup', e => { if (e.code === 'Space') up() });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (!visible && state==='play') paused = true }, {threshold:.4}).observe(scr);

  function rectHit(cx,cy,r,x,y,w,h){ const nx=Math.max(x,Math.min(cx,x+w)), ny=Math.max(y,Math.min(cy,y+h)); return (cx-nx)**2+(cy-ny)**2 < r*r }

  function update(dt){
    t += dt;
    if (state === 'ready'){ drone.y = H*.45 + Math.sin(t*2)*14; drone.a = Math.sin(t*2)*.08; return }
    if (state === 'dead'){ deadT += dt; drone.vy += 1400*dt; drone.y = Math.min(drone.y + drone.vy*dt, H+60); drone.a += dt*6; return }
    // physics
    drone.vy += (hold ? -1600 : 1150) * dt; drone.vy = Math.max(-460, Math.min(580, drone.vy));
    drone.y += drone.vy*dt; drone.a = drone.vy*.0011 + .12;
    speed = Math.min(560, 260 + score*9); dist += speed*dt;
    if (hold && Math.random()<.9) parts.push({x:drone.x-22,y:drone.y+6,vx:-speed*.6-Math.random()*80,vy:(Math.random()-.5)*60+80,l:.6,c:'#ffb547'});
    // gates
    nextGate -= speed*dt; if (nextGate <= 0){ addGate(); nextGate = Math.max(280, 380 - score*4) }
    gates.forEach(g => {
      g.x -= speed*dt;
      if (!g.passed && g.x + g.w < drone.x){ g.passed = true; score++; $('#gScore').textContent = score; beep(1040 + Math.min(score,20)*20,.06) }
      if (rectHit(drone.x,drone.y,17,g.x,0,g.w,g.top) || rectHit(drone.x,drone.y,17,g.x,g.top+g.gap,g.w,H)) crash();
    });
    gates = gates.filter(g => g.x > -80);
    cells.forEach(c => { c.x -= speed*dt; if (!c.got && Math.hypot(c.x-drone.x,c.y-drone.y) < 28){ c.got = true; score += 3; $('#gScore').textContent = score; beep(1560,.1); for(let i=0;i<14;i++) parts.push({x:c.x,y:c.y,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,l:.7,c:'#7fe0d6'}) } });
    cells = cells.filter(c => c.x > -40 && !c.got);
    if (score >= 15) egg('pilot');
    if (drone.y < 14 || drone.y > H-30) crash();
  }

  function drawDrone(){
    ctx.save(); ctx.translate(drone.x, drone.y); ctx.rotate(drone.a);
    ctx.strokeStyle = '#ece6da'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-22,-4); ctx.lineTo(22,-4); ctx.stroke();           // arms
    ctx.fillStyle = '#1d1d1a'; ctx.fillRect(-11,-10,22,13);                           // body
    ctx.fillStyle = '#ff3b1f'; ctx.fillRect(4,-8,6,6);                                // camera
    const spin = state==='dead' ? 0 : t*60;
    [-22,22].forEach(px => { ctx.save(); ctx.translate(px,-7); ctx.scale(Math.cos(spin+px),1);
      ctx.fillStyle='rgba(236,230,218,.55)'; ctx.fillRect(-13,-1.5,26,3); ctx.restore() });
    ctx.fillStyle = state==='play' && Math.floor(t*6)%2 ? '#6fdc8c' : '#1d4d2a'; ctx.fillRect(-9,0,4,3); // LED
    ctx.restore();
  }

  function draw(){
    ctx.setTransform(1,0,0,1,0,0);
    const sx = cv.width/W, sy = cv.height/H;
    ctx.setTransform(sx,0,0,sy,(Math.random()-.5)*shake*sx,(Math.random()-.5)*shake*sy); shake *= .9;
    // sky
    const g = ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#0b1018'); g.addColorStop(.6,'#3a2230'); g.addColorStop(1,'#f07a3a');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle = '#ece6da'; stars.forEach(s => { ctx.globalAlpha = .3+.3*Math.sin(t*2+s.x); ctx.fillRect(s.x,s.y,s.s,s.s) }); ctx.globalAlpha = 1;
    // sun
    ctx.fillStyle = 'rgba(255,181,71,.85)'; ctx.beginPath(); ctx.arc(W*.72,H*.78,70,0,Math.PI*2); ctx.fill();
    // skylines (parallax)
    const scroll = dist;
    ctx.fillStyle = '#2a1824'; far.forEach(b => { const x = ((b.x - scroll*.15) % 2400 + 2400) % 2400 - 60; ctx.fillRect(x, H-60-b.h, b.w, b.h+60) });
    near.forEach(b => { const x = ((b.x - scroll*.4) % 2640 + 2640) % 2640 - 110;
      ctx.fillStyle = '#120c12'; ctx.fillRect(x, H-30-b.h, b.w, b.h+30);
      ctx.fillStyle = 'rgba(255,181,71,.35)'; for (let wy = H-b.h; wy < H-40; wy += 22) if ((wy*b.win*7|0)%3===0) ctx.fillRect(x+8, wy, 6, 8) });
    // ground grid
    ctx.fillStyle = '#0b0b0a'; ctx.fillRect(0,H-30,W,30);
    ctx.strokeStyle = 'rgba(255,59,31,.35)'; ctx.lineWidth = 1;
    for (let x = -(scroll % 40); x < W; x += 40){ ctx.beginPath(); ctx.moveTo(x,H-30); ctx.lineTo(x-20,H); ctx.stroke() }
    // gates (checkered race gates)
    gates.forEach(gt => {
      [[0,gt.top],[gt.top+gt.gap,H-gt.top-gt.gap]].forEach(([y,h]) => {
        ctx.fillStyle = '#ff3b1f'; ctx.fillRect(gt.x,y,gt.w,h);
        ctx.fillStyle = '#ece6da'; for (let yy = y; yy < y+h; yy += 24) ctx.fillRect(gt.x + ((yy/24|0)%2)*23, yy, 23, 12);
      });
      ctx.fillStyle = '#ffb547'; ctx.fillRect(gt.x-6,gt.top-8,gt.w+12,8); ctx.fillRect(gt.x-6,gt.top+gt.gap,gt.w+12,8);
    });
    // battery cells
    cells.forEach(c => { const b = Math.sin(t*6)*3; ctx.fillStyle = '#7fe0d6'; ctx.fillRect(c.x-8,c.y-13+b,16,26); ctx.fillRect(c.x-4,c.y-17+b,8,4);
      ctx.fillStyle = '#0b0b0a'; ctx.fillRect(c.x-1,c.y-7+b,2,14); ctx.fillRect(c.x-5,c.y-1+b,10,2) });
    // particles
    parts.forEach(p => { ctx.globalAlpha = Math.max(p.l,0); ctx.fillStyle = p.c; ctx.fillRect(p.x,p.y,3,3) }); ctx.globalAlpha = 1;
    if (state !== 'dead' || drone.y < H+40) drawDrone();
    // OSD
    ctx.setTransform(sx,0,0,sy,0,0);
    ctx.font = '600 15px "JetBrains Mono", monospace'; ctx.fillStyle = '#fff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 4;
    ctx.textAlign = 'left'; ctx.fillText(`GATES ${String(score).padStart(3,'0')}`, 34, 44); ctx.fillText(`BEST  ${String(best).padStart(3,'0')}`, 34, 66);
    ctx.textAlign = 'right'; ctx.fillText(`${Math.round(speed*.32)} KM/H`, W-34, 44); ctx.fillText(state==='play'?'● ACRO':'DISARMED', W-34, 66);
    ctx.textAlign = 'center'; ctx.shadowBlur = 0;
    if (state === 'ready'){ overlay('GATE RUN', 'click / tap / space to arm'); }
    if (paused && state === 'play'){ overlay('PAUSED', 'press esc or click to resume'); }
    if (state === 'dead'){
      // static noise
      ctx.globalAlpha = Math.max(0, .5 - deadT*.4);
      for (let i=0;i<500;i++){ ctx.fillStyle = Math.random()<.5?'#fff':'#000'; ctx.fillRect(Math.random()*W, Math.random()*H, 4, 2) }
      ctx.globalAlpha = 1;
      overlay('SIGNAL LOST', score >= best && score > 0 ? `NEW BEST · ${score} gates — click to re-arm` : `${score} gates — click to re-arm`, '#ff3b1f');
    }
  }
  function overlay(title, sub, col){
    ctx.fillStyle = 'rgba(11,11,10,.55)'; ctx.fillRect(0,H/2-70,W,140);
    ctx.fillStyle = col || '#ece6da'; ctx.font = 'italic 64px "Instrument Serif", serif'; ctx.fillText(title, W/2, H/2+8);
    ctx.fillStyle = '#ece6da'; ctx.font = '13px "JetBrains Mono", monospace'; ctx.fillText(sub.toUpperCase(), W/2, H/2+42);
  }

  let last = performance.now();
  (function loop(now){
    const dt = Math.min((now-last)/1000, .033); last = now;
    if (visible){
      if (paused && hold && state==='play'){ paused = false }
      if (!paused) { update(dt); parts.forEach(p => { p.x += p.vx*dt; p.y += p.vy*dt; p.l -= dt*1.4 }); parts = parts.filter(p => p.l > 0) }
      draw();
    }
    requestAnimationFrame(loop);
  })(last);
}
