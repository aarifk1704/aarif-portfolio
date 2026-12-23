import React, { useEffect, useRef } from 'react';

export default function FluidCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let frame = 0;
    let raf = 0;
    let last = 0;
    const pointer = { x: -1000, y: -1000, active: false };
    const trails = [];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const palette = ['#70e0cb', '#65b9ff', '#e78ba8', '#a78bfa', '#f4b860'];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addTrail = (x, y, force = 1) => {
      trails.push({
        x, y,
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        radius: 18 + Math.random() * 28,
        life: 1,
        decay: 0.006 + Math.random() * 0.008,
        color: palette[Math.floor(Math.random() * palette.length)],
        force,
      });
      if (trails.length > 95) trails.splice(0, trails.length - 95);
    };

    const seed = () => {
      addTrail(width * 0.28, height * 0.48, 0.8);
      addTrail(width * 0.72, height * 0.52, 0.8);
      addTrail(width * 0.5, height * 0.28, 0.65);
    };

    const draw = (time) => {
      if (!canvas.isConnected) return;
      if (!reducedMotion && pointer.active && time - last > 22) {
        addTrail(pointer.x, pointer.y, 1.2);
        last = time;
      }
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'screen';
      trails.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.992;
        p.vy *= 0.992;
        p.life -= p.decay;
        const r = p.radius * (0.65 + p.life * 0.55);
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        gradient.addColorStop(0, p.color + 'a8');
        gradient.addColorStop(0.42, p.color + '55');
        gradient.addColorStop(1, p.color + '00');
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      for (let i = trails.length - 1; i >= 0; i--) {
        if (trails[i].life <= 0) trails.splice(i, 1);
      }
      if (!reducedMotion) raf = requestAnimationFrame(draw);
    };

    resize();
    seed();
    if (reducedMotion) draw(0);
    else raf = requestAnimationFrame(draw);

    const point = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onMove = (event) => { point(event); pointer.active = true; };
    const onLeave = () => { pointer.active = false; };
    const onDown = (event) => { point(event); addTrail(pointer.x, pointer.y, 1.8); };
    const clear = () => { trails.splice(0, trails.length); seed(); if (reducedMotion) draw(0); };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointercancel', onLeave);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const resetButton = canvas.parentElement?.querySelector('[data-fluid-reset]');
    resetButton?.addEventListener('click', clear);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onLeave);
      resetButton?.removeEventListener('click', clear);
    };
  }, []);

  return (
    <section className="fluid-section section-wrap" aria-labelledby="fluid-title">
      <div className="fluid-heading">
        <div>
          <p className="eyebrow">INTERACTIVE EXPERIMENT / 01</p>
          <h2 id="fluid-title">A little room<br/><span className="muted">to play with colour.</span></h2>
          <p className="body-copy">Move your cursor or finger across the canvas. Tap or click to add a fresh burst of colour.</p>
        </div>
        <button className="fluid-reset" type="button" data-fluid-reset>Reset canvas ↺</button>
      </div>
      <div className="fluid-stage">
        <canvas ref={canvasRef} aria-label="Interactive animated colour canvas. Move or touch to create flowing colour trails." />
        <span className="fluid-hint">MOVE · TOUCH · CREATE</span>
      </div>
    </section>
  );
}
