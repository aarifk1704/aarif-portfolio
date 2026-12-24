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
  const [autoFlow, setAutoFlow] = useState(false);
  const [autoSplash, setAutoSplash] = useState(false);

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
    let size = 3.5, trail = 8, swirl = 5, flowing = false, autoSplashEnabled = false;
    let pointerDown = false;
    const isMobile = window.matchMedia('(max-width: 700px), (pointer: coarse)').matches;
    const maxParticles = isMobile ? 240 : 520;
    let isVisible = true, lastFrame = 0;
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
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.6);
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
      if (particles.length > maxParticles) particles.splice(0, particles.length - maxParticles);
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
      // Draw an immediate, visible burst so the button responds even before the next frame.
      const colors = PALETTES[activePalette] || PALETTES.biolum;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
        const reach = 18 + Math.random() * Math.min(width, height) * 0.19;
        const hue = colors[i % colors.length];
        ctx.strokeStyle = 'hsla(' + hue + ', 92%, 65%, .82)';
        ctx.lineWidth = Math.max(1.2, size * (0.45 + Math.random() * 0.45));
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * 5, y + Math.sin(angle) * 5);
        ctx.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
        ctx.stroke();
        const speed = 1.6 + Math.random() * 4.8;
        spawnParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, size * (0.7 + Math.random() * 0.9), i * 0.04);
      }
      ctx.restore();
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
      // Distinct botanical silhouettes and details for every flower species.
      const radius = Math.max(10, size * 5.2);
      const paletteHue = pickColor(0).hue;
      const species = {
        rose: { count: 5, layers: 4, length: 0.78, width: 0.58, hue: 350, profile: 'round' },
        lily: { count: 6, layers: 1, length: 1.48, width: 0.29, hue: 48, profile: 'lance' },
        lotus: { count: 9, layers: 3, length: 1.18, width: 0.48, hue: 326, profile: 'pointed' },
        daisy: { count: 21, layers: 1, length: 1.02, width: 0.17, hue: 52, profile: 'slim' },
        blossom: { count: 5, layers: 1, length: 0.92, width: 0.46, hue: 336, profile: 'heart' },
        sunflower: { count: 25, layers: 2, length: 1.05, width: 0.16, hue: 42, profile: 'slim' },
      };
      const d = species[type] || species.rose;
      const hue = (d.hue * 0.72 + paletteHue * 0.28 + 360) % 360;
      const petalPath = (length, halfWidth, profile) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        if (profile === 'lance') {
          ctx.bezierCurveTo(-halfWidth * 0.58, -length * 0.26, -halfWidth * 0.45, -length * 0.78, 0, -length);
          ctx.bezierCurveTo(halfWidth * 0.45, -length * 0.78, halfWidth * 0.58, -length * 0.26, 0, 0);
        } else if (profile === 'heart') {
          ctx.bezierCurveTo(-halfWidth * 1.45, -length * 0.28, -halfWidth * 1.2, -length * 0.92, 0, -length * 0.72);
          ctx.bezierCurveTo(halfWidth * 1.2, -length * 0.92, halfWidth * 1.45, -length * 0.28, 0, 0);
        } else if (profile === 'round') {
          ctx.bezierCurveTo(-halfWidth * 1.5, -length * 0.12, -halfWidth * 1.18, -length * 0.9, 0, -length);
          ctx.bezierCurveTo(halfWidth * 1.18, -length * 0.9, halfWidth * 1.5, -length * 0.12, 0, 0);
        } else if (profile === 'slim') {
          ctx.bezierCurveTo(-halfWidth * 0.72, -length * 0.24, -halfWidth * 0.62, -length * 0.82, 0, -length);
          ctx.bezierCurveTo(halfWidth * 0.62, -length * 0.82, halfWidth * 0.72, -length * 0.24, 0, 0);
        } else {
          ctx.bezierCurveTo(-halfWidth * 1.05, -length * 0.2, -halfWidth * 0.62, -length * 0.82, 0, -length);
          ctx.bezierCurveTo(halfWidth * 0.62, -length * 0.82, halfWidth * 1.05, -length * 0.2, 0, 0);
        }
        ctx.closePath();
      };
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((hueIndex * 0.19) % (Math.PI * 2));
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineJoin = 'round';

      if (type === 'rose') {
        // Layered cupped petals curl inward into a recognisable rose bud.
        for (let layer = 3; layer >= 0; layer--) {
          const count = 5 + layer * 2;
          const len = radius * (0.48 + layer * 0.16);
          for (let i = 0; i < count; i++) {
            ctx.save();
            ctx.rotate((Math.PI * 2 * i) / count + layer * 0.43);
            const w = radius * (0.34 + layer * 0.055);
            const grad = ctx.createLinearGradient(0, 0, 0, -len);
            grad.addColorStop(0, 'hsl(' + (hue - 15) + ',78%,39%)');
            grad.addColorStop(0.55, 'hsl(' + hue + ',86%,' + (54 + layer * 2) + '%)');
            grad.addColorStop(1, 'hsl(' + (hue + 5) + ',92%,78%)');
            ctx.fillStyle = grad;
            ctx.strokeStyle = 'hsla(' + (hue - 18) + ',70%,30%,.55)';
            ctx.lineWidth = Math.max(0.7, size * 0.13);
            ctx.beginPath();
            ctx.moveTo(0, radius * 0.08);
            ctx.bezierCurveTo(-w * 1.3, -len * 0.08, -w * 1.2, -len * 0.9, 0, -len);
            ctx.bezierCurveTo(w * 1.2, -len * 0.9, w * 1.3, -len * 0.08, 0, radius * 0.08);
            ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        }
        ctx.fillStyle = 'hsl(' + (hue - 22) + ',75%,34%)';
        ctx.beginPath(); ctx.arc(0, 0, radius * 0.19, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'hsl(' + (hue + 4) + ',90%,72%)';
        ctx.lineWidth = Math.max(1, size * 0.16);
        ctx.beginPath(); ctx.arc(0, 0, radius * 0.12, 0.2, Math.PI * 1.7); ctx.stroke();
      } else {
        for (let layer = d.layers - 1; layer >= 0; layer--) {
          const count = d.count + (type === 'lotus' && layer ? 2 : 0);
          const rotation = type === 'lotus' ? layer * 0.19 : type === 'sunflower' ? layer * 0.07 : 0;
          for (let i = 0; i < count; i++) {
            ctx.save();
            ctx.rotate((Math.PI * 2 * i) / count + rotation);
            const length = radius * d.length * (1 - layer * (type === 'lotus' ? 0.17 : 0.1));
            const width = radius * d.width * (1 - layer * 0.08);
            const petalHue = hue + (i % 4) * 3 - layer * 5;
            const grad = ctx.createLinearGradient(0, 0, 0, -length);
            grad.addColorStop(0, 'hsl(' + (petalHue - 8) + ',82%,' + (type === 'sunflower' ? 48 : 52) + '%)');
            grad.addColorStop(0.58, 'hsl(' + petalHue + ',88%,68%)');
            grad.addColorStop(1, 'hsl(' + (petalHue + 8) + ',95%,86%)');
            ctx.fillStyle = grad;
            ctx.strokeStyle = 'hsla(' + (petalHue - 10) + ',65%,35%,.48)';
            ctx.lineWidth = Math.max(0.65, size * 0.11);
            petalPath(length, width, d.profile);
            ctx.fill(); ctx.stroke();
            if (type === 'lily') {
              ctx.strokeStyle = 'rgba(125,45,35,.65)';
              ctx.lineWidth = Math.max(0.65, size * 0.1);
              ctx.beginPath(); ctx.moveTo(0, -length * 0.08);
              ctx.quadraticCurveTo(0, -length * 0.48, 0, -length * 0.83); ctx.stroke();
              for (let dot = 0; dot < 4; dot++) {
                ctx.fillStyle = 'rgba(120,35,42,.72)';
                ctx.beginPath();
                ctx.arc((dot % 2 ? 1 : -1) * width * (0.24 + Math.floor(dot / 2) * 0.16), -length * (0.42 + Math.floor(dot / 2) * 0.1), Math.max(0.65, size * 0.1), 0, Math.PI * 2);
                ctx.fill();
              }
            }
            if (type === 'blossom') {
              ctx.strokeStyle = 'rgba(255,245,248,.55)';
              ctx.lineWidth = Math.max(0.6, size * 0.1);
              ctx.beginPath(); ctx.moveTo(0, -length * 0.12); ctx.lineTo(0, -length * 0.68); ctx.stroke();
            }
            ctx.restore();
          }
        }
        if (type === 'lily' || type === 'blossom') {
          ctx.strokeStyle = type === 'lily' ? '#d6a43b' : '#e8a63b';
          ctx.lineWidth = Math.max(1, size * 0.18);
          const stamens = type === 'lily' ? 6 : 8;
          for (let i = 0; i < stamens; i++) {
            const a = (Math.PI * 2 * i) / stamens;
            const reach = radius * (type === 'lily' ? 0.48 : 0.36);
            ctx.beginPath(); ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * reach, Math.sin(a) * reach); ctx.stroke();
            ctx.fillStyle = '#f6c84d';
            ctx.beginPath(); ctx.arc(Math.cos(a) * reach, Math.sin(a) * reach, Math.max(1.2, size * 0.2), 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#bd7a35';
          ctx.beginPath(); ctx.arc(0, 0, radius * 0.13, 0, Math.PI * 2); ctx.fill();
        } else {
          const centerR = radius * (type === 'sunflower' ? 0.36 : type === 'lotus' ? 0.2 : 0.23);
          ctx.fillStyle = type === 'sunflower' ? '#50301d' : type === 'lotus' ? '#f2b94f' : '#d99a24';
          ctx.beginPath(); ctx.arc(0, 0, centerR, 0, Math.PI * 2); ctx.fill();
          if (type === 'sunflower') {
            // Dense seed head with a spiral arrangement of individual seeds.
            ctx.fillStyle = '#b77a35';
            for (let i = 0; i < 52; i++) {
              const a = i * 2.399;
              const r = centerR * Math.sqrt(i / 52);
              ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(0.55, size * 0.11), 0, Math.PI * 2); ctx.fill();
            }
          } else if (type === 'daisy') {
            ctx.fillStyle = '#fff0a8';
            for (let i = 0; i < 14; i++) {
              const a = (Math.PI * 2 * i) / 14;
              ctx.beginPath(); ctx.arc(Math.cos(a) * centerR * 0.68, Math.sin(a) * centerR * 0.68, Math.max(0.5, size * 0.07), 0, Math.PI * 2); ctx.fill();
            }
          } else {
            ctx.fillStyle = '#fff0bb';
            for (let i = 0; i < 11; i++) {
              const a = (Math.PI * 2 * i) / 11;
              ctx.beginPath(); ctx.arc(Math.cos(a) * centerR * 0.65, Math.sin(a) * centerR * 0.65, Math.max(0.6, size * 0.08), 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }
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
    const animate = timestamp => {
      if (!isVisible || document.hidden) { raf = 0; return; }
      if (isMobile && timestamp - lastFrame < 33) { raf = requestAnimationFrame(animate); return; }
      lastFrame = timestamp;
      time += isMobile ? 0.018 : 0.014;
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
      raf = (flowing || particles.length > 0) ? requestAnimationFrame(animate) : 0;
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
      if (autoSplashEnabled) spawnSplash(p.x, p.y, isMobile ? 24 : 36);
      startAnimation();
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
      if (pointerDown) startAnimation();
    };
    const onUp = () => { pointerDown = false; };
    const observer = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(canvas);
    else window.addEventListener('resize', resize);
    const visibilityObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      if (isVisible) startAnimation(); else stopAnimation();
    }, { threshold: 0.01 }) : null;
    visibilityObserver?.observe(canvas);
    const onDocumentVisibility = () => document.hidden ? stopAnimation() : startAnimation();
    document.addEventListener('visibilitychange', onDocumentVisibility);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    resize();
    // Start with a small, self-painted botanical composition instead of an empty canvas.
    // The opening artwork is static; visitors can immediately clear it and start fresh.
    const paintOpeningArtwork = () => {
      const base = Math.min(width, height);
      const oldSize = size;
      size = Math.max(3.2, Math.min(6.2, base / 92));
      drawFlower(width * 0.5, height * 0.48, 'rose');
      size = Math.max(2.8, oldSize * 0.82);
      drawFlower(width * 0.29, height * 0.34, 'daisy');
      drawFlower(width * 0.72, height * 0.35, 'lily');
      drawFlower(width * 0.35, height * 0.72, 'lotus');
      drawFlower(width * 0.69, height * 0.72, 'blossom');
      size = oldSize;
      const colors = PALETTES[activePalette];
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = 'hsla(' + colors[1] + ',70%,65%,.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width * 0.5, height * 0.57);
      ctx.bezierCurveTo(width * 0.38, height * 0.78, width * 0.61, height * 0.78, width * 0.5, height * 0.96);
      ctx.stroke();
      ctx.restore();
    };
    paintOpeningArtwork();
    const startAnimation = () => {
      if (!reducedMotion && !raf && isVisible && !document.hidden && (flowing || particles.length > 0)) raf = requestAnimationFrame(animate);
    };
    const stopAnimation = () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    // Keep the canvas idle until the visitor draws, splashes, or enables Auto Flow.

    const api = {
      setTheme: name => { activeTheme = name; fillBackground(); spawnSplash(width / 2, height / 2, 56); },
      setPalette: name => { activePalette = name; },
      setBrush: name => { activeBrush = name; },
      setSize: value => { size = value; },
      setTrail: value => { trail = value; },
      setSwirl: value => { swirl = value; },
      setFlow: value => { flowing = value; if (value) startAnimation(); },
      setAutoSplash: value => { autoSplashEnabled = value; },
      splash: () => {
        const x = width * (0.28 + Math.random() * 0.44);
        const y = height * (0.28 + Math.random() * 0.44);
        spawnSplash(x, y, isMobile ? 28 : 56);
        startAnimation();
      },
      clear: () => {
        flowing = false;
        autoSplashEnabled = false;
        particles = [];
        fillBackground();
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = THEMES[activeTheme].bg;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      },
      save: () => {
        const link = document.createElement('a');
        link.download = `fluid-art-${activeTheme}-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      },
    };
    canvas.__fluidApi = api;
    return () => {
      stopAnimation();
      observer?.disconnect();
      visibilityObserver?.disconnect();
      document.removeEventListener('visibilitychange', onDocumentVisibility);
      if (!observer) window.removeEventListener('resize', resize);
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
  const updateAutoSplash = () => { const next = !autoSplash; setAutoSplash(next); canvasRef.current?.__fluidApi?.setAutoSplash(next); };
  const clearCanvas = () => {
    setAutoFlow(false);
    setAutoSplash(false);
    canvasRef.current?.__fluidApi?.clear();
  };

  return (
    <section className="fluid-section section-wrap" aria-labelledby="fluid-title">
      <style>{`
        .fluid-section{display:block;padding-top:78px;padding-bottom:96px;border-top:1px solid var(--line)}
        .fluid-heading{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:24px}
        .fluid-heading h2{font:600 clamp(34px,4vw,52px)/1.08 var(--display);letter-spacing:-2px;margin:13px 0;color:var(--text)}
        .fluid-heading .body-copy{max-width:440px;margin:12px 0 0}
        .fluid-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:14px 16px;margin-top:12px;border:1px solid var(--line);background:var(--panel);color:var(--text)}
        .fluid-control-group{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
        .fluid-controls label{display:flex;align-items:center;gap:7px;color:var(--text);font-size:12px;min-height:40px}
        .fluid-controls input[type=range]{width:76px;accent-color:var(--accent)}
        .fluid-controls select,.fluid-controls button{border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--text);padding:9px 11px;min-height:40px;font:600 12px var(--display);cursor:pointer;max-width:100%}
        .fluid-controls select{min-width:132px;color-scheme:dark}
        .fluid-controls select option{background:#151923;color:#f7f8fc}
        html[data-theme="white"] .fluid-controls select,html[data-theme="white"] .fluid-controls select option{background:#fff;color:#18252a;color-scheme:light}
        html[data-theme="rosy"] .fluid-controls select,html[data-theme="rosy"] .fluid-controls select option{background:#fff7fa;color:#51283b;color-scheme:light}
        .fluid-controls button:hover,.fluid-controls select:focus-visible{border-color:var(--accent);color:var(--accent)}
        .fluid-controls button.is-active{background:color-mix(in srgb,var(--accent) 15%,transparent);border-color:var(--accent);color:var(--accent)}
        .fluid-controls button:focus-visible,.fluid-controls select:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
        .fluid-theme-pills{display:flex;gap:5px}
        .fluid-stage{width:min(100%,680px);aspect-ratio:1/1;height:auto;margin-inline:auto;position:relative;overflow:hidden;border:1px solid var(--line);background:#07080f;isolation:isolate}
        .fluid-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:crosshair}
        .fluid-hint{position:absolute;right:16px;bottom:13px;color:#c4c8d0;font-size:8px;letter-spacing:1.6px;pointer-events:none;text-shadow:0 1px 5px #000}
        .fluid-reset{border:1px solid var(--line);background:var(--panel);color:var(--text);padding:10px 13px;font:500 10px var(--display);cursor:pointer}
        .fluid-reset:hover{border-color:var(--accent);color:var(--accent)}
        @media(max-width:700px){.fluid-section{padding-top:52px;padding-bottom:60px}.fluid-heading{align-items:flex-start;flex-direction:column;gap:12px}.fluid-heading h2{font-size:clamp(30px,9vw,38px)}.fluid-stage{width:100%;height:auto;aspect-ratio:1/1}.fluid-controls{align-items:stretch;padding:12px;gap:12px}.fluid-control-group{width:100%;gap:8px;align-items:center}.fluid-controls label{flex:1;min-width:calc(50% - 8px);justify-content:space-between;flex-wrap:wrap}.fluid-controls input[type=range]{width:min(100%,110px)}.fluid-controls select{flex:1;min-width:0}.fluid-controls button{flex:1 1 auto;min-width:calc(50% - 8px);font-size:12px}.fluid-theme-pills{flex:1;flex-wrap:wrap}.fluid-theme-pills button{min-width:calc(50% - 6px)}}
        @media(prefers-reduced-motion:reduce){.fluid-controls button{transition:none}}
      `}</style>
      <div className="fluid-heading">
        <div>
          <p className="eyebrow">INTERACTIVE EXPERIMENT / 01</p>
          <h2 id="fluid-title">Fluid art, in motion.</h2>
          <p className="body-copy">A little floral artwork appears when the canvas opens. Press Clear whenever you want a blank canvas, then draw freely with your own brushes and colours.</p>
        </div>
        <button className="fluid-reset" type="button" onClick={clearCanvas}>Reset canvas ↺</button>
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
          <button type="button" className={autoSplash ? 'is-active' : ''} aria-pressed={autoSplash} onClick={updateAutoSplash}>Auto Splash: {autoSplash ? 'On' : 'Off'}</button>
          <button type="button" onClick={() => run('splash')}>Splash</button>
          <button type="button" onClick={clearCanvas}>Clear</button>
          <button type="button" className="is-active" onClick={() => run('save')}>Save PNG ↓</button>
        </div>
      </div>
    </section>
  );
}
