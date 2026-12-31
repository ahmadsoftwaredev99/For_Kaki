import React, { useMemo } from 'react';

function PetalSvg({ color, size }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 28 34" fill="none" aria-hidden="true">
      <path
        d="M14 2C21.5 5.5 26 13.5 23.8 22.2C22 29.2 16.8 32 14 32C11.2 32 6 29.2 4.2 22.2C2 13.5 6.5 5.5 14 2Z"
        fill={color}
      />
      <path
        d="M14 5C17 11 17 20 14 29"
        stroke="rgba(255,220,230,0.35)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HeartSvg({ color, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

export default function AmbientEffects({ reducedDensity = false }) {
  const { hearts, petals, sparks } = useMemo(() => {
    const heartCount = reducedDensity ? 6 : 12;
    const petalCount = reducedDensity ? 7 : 13;
    const sparkCount = reducedDensity ? 10 : 18;

    const heartsList = Array.from({ length: heartCount }, (_, i) => ({
      id: `h-${i}`,
      left: `${(i * 8.4 + 4) % 94}%`,
      size: 10 + (i % 4) * 5,
      duration: 14 + (i % 5) * 3.2,
      delay: -(i * 2.1),
      sway: (i % 2 === 0 ? 1 : -1) * (16 + (i % 3) * 10),
      opacity: 0.16 + (i % 3) * 0.08,
      color: i % 3 === 0 ? 'rgba(230, 194, 128, 0.55)' : 'rgba(242, 124, 155, 0.55)',
    }));

    const petalColors = [
      'rgba(196, 56, 94, 0.62)',
      'rgba(229, 98, 134, 0.52)',
      'rgba(148, 30, 62, 0.66)',
      'rgba(245, 168, 188, 0.44)',
    ];

    const petalsList = Array.from({ length: petalCount }, (_, i) => ({
      id: `p-${i}`,
      left: `${(i * 7.8 + 3) % 95}%`,
      size: 12 + (i % 4) * 4,
      duration: 13 + (i % 6) * 2.8,
      delay: -(i * 1.9),
      sway: (i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 11),
      opacity: 0.4 + (i % 3) * 0.14,
      color: petalColors[i % petalColors.length],
    }));

    const sparksList = Array.from({ length: sparkCount }, (_, i) => ({
      id: `s-${i}`,
      left: `${(i * 13.7 + 7) % 96}%`,
      top: `${(i * 17.3 + 5) % 92}%`,
      size: 2 + (i % 3) * 2,
      duration: 3 + (i % 4) * 1.1,
      delay: -(i * 0.7),
    }));

    return { hearts: heartsList, petals: petalsList, sparks: sparksList };
  }, [reducedDensity]);

  return (
    <div className="ambient-layer" aria-hidden="true">
      <div className="ambient-aura ambient-aura--one" />
      <div className="ambient-aura ambient-aura--two" />

      {sparks.map((s) => (
        <span
          key={s.id}
          className="gold-spark"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {hearts.map((h) => (
        <div
          key={h.id}
          className="floating-heart"
          style={{
            left: h.left,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
            '--sway': `${h.sway}px`,
            '--item-opacity': h.opacity,
          }}
        >
          <HeartSvg color={h.color} size={h.size} />
        </div>
      ))}

      {petals.map((p) => (
        <div
          key={p.id}
          className="falling-petal"
          style={{
            left: p.left,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            '--sway': `${p.sway}px`,
            '--item-opacity': p.opacity,
          }}
        >
          <PetalSvg color={p.color} size={p.size} />
        </div>
      ))}
    </div>
  );
}
