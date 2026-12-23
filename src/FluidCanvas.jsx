import React, { useEffect, useRef, useState } from 'react';

const THEMES = {
  dark: { bg: '#07080f', rgb: '7, 8, 15', blend: 'lighter', glow: true, alpha: 0.72, shift: 0 },
  white: { bg: '#f7f7fb', rgb: '247, 247, 251', blend: 'source-over', glow: false, alpha: 0.42, shift: -18 },
  rosy: { bg: '#fff1f5', rgb: '255, 241, 245', blend: 'source-over', glow: false, alpha: 0.45, shift: -14 },
  ocean: { bg: '#07111e', rgb: '7, 17, 30', blend: 'lighter', glow: true, alpha: 0.68, shift: -2 },
};
const PALETTES = {
  biolum: [185, 265, 310, 165],
  aurora: [140, 175, 210, 270],
  sunset: [8, 28, 48, 338],
  cyberRose: [320, 345, 285, 195],
};

export default function FluidCanvas() {
  const canvasRef = useRef(null);
  const [theme, setTheme] = useState('dark');
  const [palette, setPalette] = useState('biolum');
  const [brush, setBrush] = useState('pen');
  const [brushSize, setBrushSize] = useState(3.5);
  const [trailLength, setTrailLength] = useState(8);
  const [turbulence, setTurbulence] = useState(5);
  const [autoFlow, setAutoFlow] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return undefined;

    let width = 1, height = 1, dpr = 1, time = 0, hueIndex = 0, raf = 0;
    let particles = [];
    let activeTheme = 'dark';
    let activePalette = 'biolum';
    let activeBrush = 'pen';
    let size = 3.5, trail = 8, swirl = 5, flowing = true;
    let pointerDown = false;
    const pointer = { x: 0, y: 0, px: 0, py: 0, active: false };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const fillBackground = () => {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.shadowBlur = 0;
      ctx.fillStyle = THEMES[activeTheme].bg;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fillBackground();
    };
    const pickColor = (offset = 0) => {
      const stops = PALETTES[activePalette] || PALETTES.biolum;
      const idx = Math.floor((hueIndex + offset) % stops.length);
      const next = (idx + 1) % stops.length;
      const t = (hueIndex + offset) % 1;
      const delta = ((stops[next] - stops[idx] + 540) % 360) - 180;
      return {
        hue: (stops[idx] + delta * t + 360) % 360,
        sat: activeTheme === 'dark' || activeTheme === 'ocean' ? 95 : 82,
        light: clamp(60 + THEMES[activeTheme].shift, 34, 72),
      };
    };
    const spawnParticle = (x, y, vx, vy, override = null, hueOffset = 0) => {
      const color = pickColor(hueOffset);
      const life = 48 + Math.random() * 68;
      particles.push({
        x, y, px: x, py: y, vx, vy,
        size: override ?? size * (0.65 + Math.random() * 0.9),
        ...color, life, maxLife: life,
      });
      if (particles.length > 950) particles.splice(0, particles.length - 950);
    };
    const spawnStream = (x, y, vx, vy, count = 5) => {
      hueIndex = (hueIndex + 0.045) % 4;
      for (let i = 0; i < count; i++) {
        const jitter = 0.8 + Math.random() * 1.4;
        const angle = Math.random() * Math.PI * 2;
        const spread = (Math.random() - 0.5) * 18;
        spawnParticle(
          x + Math.cos(angle) * Math.abs(spread) * 0.4,
          y + Math.sin(angle) * Math.abs(spread) * 0.4,
          vx * 0.22 + Math.cos(angle) * jitter,
          vy * 0.22 + Math.sin(angle) * jitter,
          null,
          i * 0.06,
        );
      }
    };
    const spawnSplash = (x, y, count = 72) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
        const speed = 1.6 + Math.random() * 4.8;
        spawnParticle(
          x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
          size * (0.7 + Math.random() * 0.9), i * 0.04,
        );
      }
      hueIndex = (hueIndex + 0.7) % 4;
    };
    // Paint a visible stroke directly to the canvas as well as adding fluid particles.
    // This makes click-and-drag drawing reliable even when particle trails are subtle.
    const drawBrush = (x1, y1, x2, y2) => {
      const hue = (hueIndex * 90 + 185) % 360;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.9;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = `hsl(${hue}, 95%, 62%)`;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = Math.max(3, size * 2.8);
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = THEMES[activeTheme].glow ? 18 : 5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x2, y2, Math.max(2, size * 1.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    const drawFlower = (x, y, type) => {
      const designs = {
        rose: { petals: 12, hue: 345, layers: 3, shape: 0.82 },
        lily: { petals: 6, hue: 48, layers: 1, shape: 1.25 },
        lotus: { petals: 10, hue: 320, layers: 2, shape: 1.08 },
        daisy: { petals: 12, hue: 48, layers: 1, shape: 0.9 },
        blossom: { petals: 5, hue: 330, layers: 1, shape: 0.85 },
        sunflower: { petals: 16, hue: 43, layers: 1, shape: 0.78 },
      };
      const design = designs[type] || designs.rose;
      const radius = Math.max(9, size * 4.8);
      const petalLength = radius * design.shape;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((hueIndex * 0.35) % (Math.PI * 2));
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'round';
      for (let layer = design.layers - 1; layer >= 0; layer--) {
        for (let i = 0; i < design.petals; i++) {
          const angle = (Math.PI * 2 * i) / design.petals + layer * 0.22;
          ctx.save();
          ctx.rotate(angle);
          const length = petalLength * (1 - layer * 0.19);
          const width = radius * (type === 'lily' ? 0.34 : 0.42) * (1 - layer * 0.19);
          const hue = design.hue + (i % 3) * 7 - layer * 5;
          const gradient = ctx.createLinearGradient(0, 0, 0, -length);
          gradient.addColorStop(0, `hsla(${hue}, 88%, 58%, .98)`);
          gradient.addColorStop(1, `hsla(${hue + 10}, 95%, 78%, .94)`);
          ctx.fillStyle = gradient;
          ctx.strokeStyle = `hsla(${hue - 8}, 75%, 35%, .55)`;
          ctx.lineWidth = Math.max(0.7, size * 0.16);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-width * 0.85, -length * 0.28, -width * 0.72, -length * 0.92, 0, -length);
          ctx.bezierCurveTo(width * 0.72, -length * 0.92, width * 0.85, -length * 0.28, 0, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (type === 'lily') {
            ctx.fillStyle = 'rgba(120,35,50,.65)';
            for (let dot = 0; dot < 3; dot++) {
              ctx.beginPath();
              ctx.arc((dot - 1) * width * 0.2, -length * 0.55, Math.max(0.7, size * 0.12), 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }
      ctx.fillStyle = type === 'sunflower' ? '#56351f' : '#f7d36a';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2.5, radius * (type === 'sunflower' ? 0.32 : 0.2)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      hueIndex = (hueIndex + 0.18) % 4;
    };
    const flowAngle = (x, y, t) => {
      const scale = 0.0022 + swirl * 0.00028;
      const a = Math.sin(x * scale + t * 0.7) * Math.cos(y * scale - t * 0.5);
      const b = Math.sin((x + y) * scale * 0.75 - t * 0.45);
      return (a + b) * Math.PI * (0.85 + swirl * 0.14);
    };
    const updateAutoBrushes = () => {
      const cx = width * 0.5, cy = height * 0.5;
      const rx = width * 0.34, ry = height * 0.32;
      const x1 = cx + Math.sin(time * 0.92) * rx;
      const y1 = cy + Math.sin(time * 1.41 + 0.6) * ry;
      spawnStream(x1, y1, Math.cos(time * 0.92) * 8, Math.cos(time * 1.41 + 0.6) * 10, 3);
      const x2 = cx + Math.cos(time * 0.67 + 2.1) * rx * 0.78;
      const y2 = cy + Math.sin(time * 1.13 + 1.4) * ry * 0.85;
      spawnStream(x2, y2, -Math.sin(time * 0.67 + 2.1) * 7, Math.cos(time * 1.13 + 1.4) * 8, 2);
    };
    const animate = () => {
      time += 0.014;
      const t = THEMES[activeTheme];
      const fade = 0.012 + (11 - trail) * 0.016;
      ctx.globalCompositeOperation = 'source-over';
      ctx.shadowBlur = 0;
      ctx.fillStyle = `rgba(${t.rgb}, ${fade.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
      if (flowing) updateAutoBrushes();
      ctx.globalCompositeOperation = t.blend;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const force = 0.08 + swirl * 0.032;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.px = p.x; p.py = p.y;
        const angle = flowAngle(p.x, p.y, time);
        p.vx = (p.vx + Math.cos(angle) * force) * 0.962;
        p.vy = (p.vy + Math.sin(angle) * force) * 0.962;
        p.x += p.vx; p.y += p.vy; p.life -= 1;
        if (p.life <= 0 || p.x < -40 || p.x > width + 40 || p.y < -40 || p.y > height + 40) {
          particles.splice(i, 1); continue;
        }
        const progress = p.life / p.maxLife;
        const alpha = Math.sin(progress * Math.PI) * t.alpha;
        const stroke = Math.max(0.5, p.size * (0.35 + progress * 0.85));
        ctx.beginPath();
        ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = `hsla(${p.hue.toFixed(1)}, ${p.sat}%, ${p.light}%, ${alpha.toFixed(3)})`;
        ctx.lineWidth = stroke;
        ctx.shadowColor = `hsl(${p.hue.toFixed(1)}, ${p.sat}%, ${p.light}%)`;
        ctx.shadowBlur = t.glow ? stroke * 2.6 : 0;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(animate);
    };
    const coords = e => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onDown = e => {
      const p = coords(e);
      pointerDown = true;
      pointer.x = pointer.px = p.x; pointer.y = pointer.py = p.y; pointer.active = true;
      if (activeBrush === 'pen') drawBrush(p.x, p.y, p.x, p.y);
      else drawFlower(p.x, p.y, activeBrush);
      spawnSplash(p.x, p.y, 18);
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* pointer capture may be unavailable */ }
      }
    };
    const onMove = e => {
      const p = coords(e);
      if (!pointer.active) { pointer.px = p.x; pointer.py = p.y; pointer.active = true; }
      pointer.x = p.x; pointer.y = p.y;
      const vx = clamp(pointer.x - pointer.px, -28, 28);
      const vy = clamp(pointer.y - pointer.py, -28, 28);
      if (pointerDown && Math.hypot(vx, vy) > 0.1) drawBrush(pointer.px, pointer.py, p.x, p.y);
      const distance = Math.hypot(vx, vy);
      if (pointerDown && distance > 0.1) {
        if (activeBrush === 'pen') drawBrush(pointer.px, pointer.py, p.x, p.y);
        else {
          const spacing = Math.max(9, size * 3.4);
          const steps = Math.max(1, Math.ceil(distance / spacing));
          for (let step = 1; step <= steps; step++) {
            const ratio = step / steps;
            drawFlower(pointer.px + vx * ratio, pointer.py + vy * ratio, activeBrush);
          }
        }
      }
      if (distance > 0.3) spawnStream(p.x, p.y, vx, vy, pointerDown ? 5 : 2);
      pointer.px = p.x; pointer.py = p.y;
    };
    const onUp = () => { pointerDown = false; };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    resize();
    spawnSplash(width * 0.5, height * 0.5, 72);
    if (reducedMotion) {
      // Draw one frame for users who request reduced motion; controls remain usable.
      animate();
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(animate);
    }

    const api = {
      setTheme: name => { activeTheme = name; fillBackground(); spawnSplash(width / 2, height / 2, 56); },
      setPalette: name => { activePalette = name; },
      setBrush: name => { activeBrush = name; },
      setSize: value => { size = value; },
      setTrail: value => { trail = value; },
      setSwirl: value => { swirl = value; },
      setFlow: value => { flowing = value; },
      splash: () => spawnSplash(width * (0.28 + Math.random() * 0.44), height * (0.28 + Math.random() * 0.44), 84),
      clear: () => { particles = []; fillBackground(); },
      save: () => {
        const link = document.createElement('a');
        link.download = `fluid-art-${activeTheme}-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      },
    };
    canvas.__fluidApi = api;
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      delete canvas.__fluidApi;
    };
  }, []);

  const run = action => canvasRef.current?.__fluidApi?.[action]?.();
  const updateTheme = value => { setTheme(value); canvasRef.current?.__fluidApi?.setTheme(value); };
  const updatePalette = value => { setPalette(value); canvasRef.current?.__fluidApi?.setPalette(value); };
  const updateBrush = value => { setBrush(value); canvasRef.current?.__fluidApi?.setBrush(value); };
  const updateSize = value => { setBrushSize(value); canvasRef.current?.__fluidApi?.setSize(value); };
  const updateTrail = value => { setTrailLength(value); canvasRef.current?.__fluidApi?.setTrail(value); };
  const updateSwirl = value => { setTurbulence(value); canvasRef.current?.__fluidApi?.setSwirl(value); };
  const updateFlow = () => { const next = !autoFlow; setAutoFlow(next); canvasRef.current?.__fluidApi?.setFlow(next); };

  return (
    <section className="fluid-section section-wrap" aria-labelledby="fluid-title">
      <style>{`
        .fluid-section{display:block;padding-top:78px;padding-bottom:96px;border-top:1px solid var(--line)}
        .fluid-heading{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:24px}
        .fluid-heading h2{font:600 clamp(34px,4vw,52px)/1.08 var(--display);letter-spacing:-2px;margin:13px 0;color:var(--text)}
        .fluid-heading .body-copy{max-width:440px;margin:12px 0 0}
        .fluid-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:14px 16px;margin-top:12px;border:1px solid var(--line);background:var(--panel)}
        .fluid-control-group{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
        .fluid-controls label{display:flex;align-items:center;gap:7px;color:var(--muted);font-size:10px}
        .fluid-controls input[type=range]{width:76px;accent-color:var(--accent)}
        .fluid-controls select,.fluid-controls button{border:1px solid var(--line);background:transparent;color:var(--text);padding:8px 10px;font:500 10px var(--display);cursor:pointer}
        .fluid-controls button:hover,.fluid-controls select:focus-visible{border-color:var(--accent);color:var(--accent)}
        .fluid-controls button.is-active{background:color-mix(in srgb,var(--accent) 15%,transparent);border-color:var(--accent);color:var(--accent)}
        .fluid-theme-pills{display:flex;gap:5px}
        .fluid-stage{width:min(100%,680px);aspect-ratio:1/1;height:auto;margin-inline:auto;position:relative;overflow:hidden;border:1px solid var(--line);background:#07080f;isolation:isolate}
        .fluid-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:crosshair}
        .fluid-hint{position:absolute;right:16px;bottom:13px;color:#c4c8d0;font-size:8px;letter-spacing:1.6px;pointer-events:none;text-shadow:0 1px 5px #000}
        .fluid-reset{border:1px solid var(--line);background:var(--panel);color:var(--text);padding:10px 13px;font:500 10px var(--display);cursor:pointer}
        .fluid-reset:hover{border-color:var(--accent);color:var(--accent)}
        @media(max-width:700px){.fluid-section{padding-top:65px;padding-bottom:72px}.fluid-heading{align-items:flex-start;flex-direction:column}.fluid-heading h2{font-size:38px}.fluid-stage{width:100%;height:auto;aspect-ratio:1/1}.fluid-controls{align-items:flex-start}.fluid-control-group{width:100%}.fluid-controls input[type=range]{width:65px}}
        @media(prefers-reduced-motion:reduce){.fluid-controls button{transition:none}}
      `}</style>
      <div className="fluid-heading">
        <div>
          <p className="eyebrow">INTERACTIVE EXPERIMENT / 01</p>
          <h2 id="fluid-title">Fluid art, in motion.</h2>
          <p className="body-copy">Drag, tap and experiment with colour. Create your own glowing currents and save your artwork.</p>
        </div>
        <button className="fluid-reset" type="button" onClick={() => run('clear')}>Reset canvas ↺</button>
      </div>
      <div className="fluid-stage" style={{ background: THEMES[theme].bg }}>
        <canvas ref={canvasRef} aria-label="Interactive fluid art canvas. Drag or touch to paint flowing colour trails." />
        <span className="fluid-hint">MOVE · DRAG · TOUCH · CREATE</span>
      </div>
      <div className="fluid-controls">
        <div className="fluid-control-group">
          <div className="fluid-theme-pills" role="group" aria-label="Canvas theme">
            {Object.keys(THEMES).map(name => <button key={name} type="button" className={theme === name ? 'is-active' : ''} aria-pressed={theme === name} onClick={() => updateTheme(name)}>{name === 'ocean' ? 'Ocean' : name[0].toUpperCase() + name.slice(1)}</button>)}
          </div>
          <select aria-label="Colour palette" value={palette} onChange={e => updatePalette(e.target.value)}>
            <option value="biolum">Bioluminescent</option><option value="aurora">Aurora Mist</option><option value="sunset">Sunset Coral</option><option value="cyberRose">Cyber Rose</option>
          </select>
        </div>
        <div className="fluid-control-group">
          <label>Brush
            <select aria-label="Drawing brush" value={brush} onChange={e => updateBrush(e.target.value)}>
              <option value="pen">Smooth pen</option>
              <option value="rose">Rose petals</option>
              <option value="lily">Lily</option>
              <option value="lotus">Lotus</option>
              <option value="daisy">Daisy</option>
              <option value="blossom">Cherry blossom</option>
              <option value="sunflower">Sunflower</option>
            </select>
          </label>
          <label>Size <input aria-label="Brush size" type="range" min="1.5" max="8" step="0.5" value={brushSize} onChange={e => updateSize(Number(e.target.value))}/></label>
          <label>Trail <input aria-label="Trail length" type="range" min="1" max="10" value={trailLength} onChange={e => updateTrail(Number(e.target.value))}/></label>
          <label>Swirl <input aria-label="Swirl strength" type="range" min="1" max="10" value={turbulence} onChange={e => updateSwirl(Number(e.target.value))}/></label>
        </div>
        <div className="fluid-control-group">
          <button type="button" className={autoFlow ? 'is-active' : ''} aria-pressed={autoFlow} onClick={updateFlow}>Auto Flow: {autoFlow ? 'On' : 'Off'}</button>
          <button type="button" onClick={() => run('splash')}>Splash</button>
          <button type="button" onClick={() => run('clear')}>Clear</button>
          <button type="button" className="is-active" onClick={() => run('save')}>Save PNG ↓</button>
        </div>
      </div>
    </section>
  );
}
