import React, { useEffect, useRef } from 'react';

/**
 * PythonDataBackground
 * Elegant, minimalist background featuring floating data dots and an interconnected
 * constellation network lattice over a subtle 3D coordinate plane.
 * Clean, lightweight, 60 FPS, with zero text or formulas.
 */
export default function PythonDataBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const DOT_COUNT = isMobile ? 35 : 75;
    const MAX_DISTANCE = isMobile ? 110 : 140;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speedFactor = prefersReducedMotion ? 0.15 : 1.0;

    // Palette: Python blue #3776AB, emerald #2DD4A7, cyan #38BDF8, slate #64748B
    const dotColors = ['#3776AB', '#2DD4A7', '#38BDF8', '#64748B'];

    // Mouse tracking for subtle interactive air currents
    let mouseX = -1000;
    let mouseY = -1000;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    const handleMouseLeave = () => {
      mouseX = -1000;
      mouseY = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    // Initialize floating dots with 3D depth
    const dots = [];
    for (let i = 0; i < DOT_COUNT; i++) {
      const z = Math.random() * 0.8 + 0.3; // Depth factor (0.3 background to 1.1 foreground)
      dots.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        vx: (Math.random() - 0.5) * 0.4 * z * speedFactor,
        vy: -(Math.random() * 0.4 + 0.15) * z * speedFactor, // Gently drift upward
        radius: (Math.random() * 1.6 + 1.2) * z,
        color: dotColors[i % dotColors.length],
        alpha: Math.random() * 0.35 + 0.25 * z,
        dispX: 0,
        dispY: 0,
      });
    }

    // Ground coordinate grid lines
    const gridLines = [];
    const GRID_SIZE = 700;
    const GRID_STEP = isMobile ? 180 : 120;
    for (let gx = -GRID_SIZE; gx <= GRID_SIZE; gx += GRID_STEP) {
      gridLines.push([
        { x: gx, y: 320, z: -GRID_SIZE },
        { x: gx, y: 320, z: GRID_SIZE },
      ]);
    }
    for (let gz = -GRID_SIZE; gz <= GRID_SIZE; gz += GRID_STEP) {
      gridLines.push([
        { x: -GRID_SIZE, y: 320, z: gz },
        { x: GRID_SIZE, y: 320, z: gz },
      ]);
    }

    const FOCAL_LENGTH = 450;
    const project = (px, py, pz) => {
      const dist = pz + FOCAL_LENGTH + 300;
      if (dist <= 10) return null;
      const s = FOCAL_LENGTH / dist;
      return {
        x2d: width / 2 + px * s,
        y2d: height / 2 + py * s,
        scale: s,
      };
    };

    let isRunning = true;
    let lastTime = performance.now();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        isRunning = false;
        cancelAnimationFrame(animationFrameId);
      } else {
        if (!isRunning) {
          isRunning = true;
          lastTime = performance.now();
          renderLoop();
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const renderLoop = () => {
      if (!isRunning) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw subtle 3D coordinate ground grid
      ctx.lineWidth = 0.6;
      for (let i = 0; i < gridLines.length; i++) {
        const p1 = project(gridLines[i][0].x, gridLines[i][0].y, gridLines[i][0].z);
        const p2 = project(gridLines[i][1].x, gridLines[i][1].y, gridLines[i][1].z);
        if (p1 && p2) {
          ctx.strokeStyle = 'rgba(38, 54, 74, 0.22)';
          ctx.beginPath();
          ctx.moveTo(p1.x2d, p1.y2d);
          ctx.lineTo(p2.x2d, p2.y2d);
          ctx.stroke();
        }
      }

      // 2. Update dot positions & mouse interaction
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];

        if (!prefersReducedMotion) {
          dot.x += (dot.vx + dot.dispX) * 60 * dt;
          dot.y += (dot.vy + dot.dispY) * 60 * dt;
        }

        // Smoothly recover from mouse air displacement
        dot.dispX *= 0.92;
        dot.dispY *= 0.92;

        // Subtle mouse push
        if (mouseX > -500) {
          const dx = dot.x - mouseX;
          const dy = dot.y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const pushRadius = 110;

          if (dist < pushRadius && dist > 1) {
            const force = (1 - dist / pushRadius) * 2.2 * dot.z;
            dot.dispX += (dx / dist) * force;
            dot.dispY += (dy / dist) * force;
          }
        }

        // Screen wrap
        if (dot.y < -10) {
          dot.y = height + 10;
          dot.x = Math.random() * width;
        }
        if (dot.x < -10) dot.x = width + 10;
        if (dot.x > width + 10) dot.x = -10;
      }

      // 3. Draw delicate connecting constellation lines between nearby dots
      ctx.lineWidth = 0.65;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < MAX_DISTANCE) {
            const lineAlpha = (1 - dist / MAX_DISTANCE) * 0.16 * Math.min(a.z, b.z);
            ctx.strokeStyle = `rgba(55, 118, 171, ${lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // 4. Draw floating data dots
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];

        ctx.save();
        ctx.fillStyle = dot.color;
        ctx.globalAlpha = dot.alpha;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        ctx.fill();

        // Subtle outer pulse for emerald nodes
        if (dot.color === '#2DD4A7' && dot.z > 0.6) {
          ctx.strokeStyle = 'rgba(45, 212, 167, 0.2)';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, dot.radius + 2.5 * dot.z, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        background: 'transparent',
      }}
    />
  );
}
