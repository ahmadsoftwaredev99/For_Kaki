import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';

const PALETTE = [
  ['#ff8fb1', '#ffd6e5'],
  ['#f5dfb0', '#fff7e0'],
  ['#f27c9b', '#e6c280'],
  ['#ffa3be', '#fff0f5'],
  ['#e8b96a', '#ffdfe9'],
];

export default function FireworksSection({ onReplay }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = [];
    const rockets = [];
    const stars = Array.from({ length: 65 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      r: Math.random() * 1.6 + 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const explode = (x, y, heart = false) => {
      const pair = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const count = heart ? 56 : 58 + Math.floor(Math.random() * 28);

      for (let i = 0; i < count; i += 1) {
        let vx;
        let vy;
        if (heart) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const scale = 0.16 + Math.random() * 0.03;
          vx = hx * scale;
          vy = hy * scale;
        } else {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 4.4 + 1.2;
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
        }

        particles.push({
          x,
          y,
          vx,
          vy,
          alpha: 1,
          decay: 0.01 + Math.random() * 0.012,
          color: i % 2 === 0 ? pair[0] : pair[1],
          size: Math.random() * 2.4 + 1.2,
          trail: [],
        });
      }
    };

    const launchRocket = (targetX) => {
      const x = targetX ?? width * (0.16 + Math.random() * 0.68);
      const targetY = height * (0.14 + Math.random() * 0.34);
      rockets.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -(7.2 + Math.random() * 2.6),
        targetY,
        color: '#f5dfb0',
        heart: Math.random() < 0.28,
      });
    };

    const handlePointerDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      explode(e.clientX - rect.left, e.clientY - rect.top, Math.random() < 0.45);
    };
    canvas.addEventListener('pointerdown', handlePointerDown);

    // Opening celebratory salvo
    explode(width * 0.3, height * 0.28, false);
    window.setTimeout(() => explode(width * 0.72, height * 0.25, true), 420);
    window.setTimeout(() => explode(width * 0.5, height * 0.2, false), 820);

    const launchTimer = window.setInterval(() => {
      launchRocket();
      if (Math.random() < 0.38) {
        window.setTimeout(() => launchRocket(), 260);
      }
    }, 1150);

    let rafId;
    const animate = () => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(12, 3, 8, 0.22)';
      ctx.fillRect(0, 0, width, height);

      // Subtle twinkling stars
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.phase += s.speed;
        const opacity = 0.22 + (Math.sin(s.phase) + 1) * 0.28;
        ctx.fillStyle = `rgba(245, 223, 176, ${opacity})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'lighter';

      // Rockets
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.04;

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.6) {
          explode(r.x, r.y, r.heart);
          rockets.splice(i, 1);
        }
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.055;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let j = 1; j < p.trail.length; j += 1) {
            ctx.lineTo(p.trail[j].x, p.trail[j].y);
          }
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha * 0.45;
          ctx.lineWidth = p.size * 0.7;
          ctx.stroke();
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(animate);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(launchTimer);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <motion.section
      className="story-stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <canvas
        ref={canvasRef}
        className="fireworks-canvas"
        aria-label="Interactive New Year fireworks. Tap anywhere to launch more."
      />

      <motion.div
        className="finale-overlay"
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.35, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="finale-year">
          <Sparkles size={14} style={{ marginRight: 8, verticalAlign: -2 }} />
          2026 → 2027
          <Sparkles size={14} style={{ marginLeft: 8, verticalAlign: -2 }} />
        </div>

        <h1 className="finale-message">
          Happy New Year 2027, Zainab ✨ I want you with me in every new year.
        </h1>

        <div className="gold-divider" aria-hidden="true">
          <span>❤️</span>
        </div>

        <p className="finale-hint">Tap anywhere in the sky to launch fireworks ✨</p>

        <div className="btn-next-wrap" style={{ marginTop: 18 }}>
          <button type="button" className="btn-secondary" onClick={onReplay}>
            <RotateCcw size={15} />
            Read from the start
          </button>
        </div>
      </motion.div>
    </motion.section>
  );
}
