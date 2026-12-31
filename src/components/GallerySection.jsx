import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Heart, Moon, Sparkles, X } from 'lucide-react';
import { GALLERY_PHOTOS } from '../data/photos';

function PlaceholderArt({ theme }) {
  if (theme === 'rose-sunset') {
    return (
      <svg viewBox="0 0 240 260" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="g-sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#350d22" />
            <stop offset="48%" stopColor="#9d3257" />
            <stop offset="82%" stopColor="#e8949e" />
            <stop offset="100%" stopColor="#f7d3aa" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill="url(#g-sunset)" />
        <circle cx="120" cy="148" r="46" fill="#ffe7be" opacity="0.88" />
        <circle cx="120" cy="148" r="68" fill="#ffd1b0" opacity="0.22" />
        <path d="M0 198 Q65 170 130 194 T240 184 L240 260 L0 260 Z" fill="#2c0918" opacity="0.88" />
        <path d="M0 218 Q90 194 170 218 T240 210 L240 260 L0 260 Z" fill="#18040c" />
        <circle cx="52" cy="54" r="2" fill="#fff5e0" opacity="0.8" />
        <circle cx="188" cy="44" r="1.6" fill="#fff5e0" opacity="0.7" />
        <circle cx="154" cy="76" r="1.4" fill="#ffe8c2" opacity="0.65" />
      </svg>
    );
  }

  if (theme === 'golden-night') {
    return (
      <svg viewBox="0 0 240 260" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="g-night" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14050e" />
            <stop offset="55%" stopColor="#3c1125" />
            <stop offset="100%" stopColor="#692638" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill="url(#g-night)" />
        <circle cx="170" cy="68" r="28" fill="#f5dfb0" opacity="0.92" />
        <circle cx="158" cy="60" r="26" fill="#270b18" />
        <circle cx="48" cy="48" r="2.2" fill="#f5dfb0" opacity="0.9" />
        <circle cx="88" cy="36" r="1.5" fill="#fff" opacity="0.75" />
        <circle cx="114" cy="96" r="2" fill="#f9b8c8" opacity="0.8" />
        <circle cx="62" cy="126" r="1.4" fill="#f5dfb0" opacity="0.75" />
        <circle cx="192" cy="142" r="2.1" fill="#f5dfb0" opacity="0.75" />
        <circle cx="96" cy="176" r="40" fill="#e6c280" opacity="0.14" />
        <circle cx="144" cy="196" r="34" fill="#f27c9b" opacity="0.18" />
        <path
          d="M120 176c-12-14-34-10-34 8 0 18 34 36 34 36s34-18 34-36c0-18-22-22-34-8z"
          fill="#f49bb4"
          opacity="0.72"
        />
      </svg>
    );
  }

  if (theme === 'velvet-moon') {
    return (
      <svg viewBox="0 0 240 260" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="g-velvet" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#7c2141" />
            <stop offset="60%" stopColor="#350b1c" />
            <stop offset="100%" stopColor="#120309" />
          </radialGradient>
        </defs>
        <rect width="240" height="260" fill="url(#g-velvet)" />
        <ellipse cx="120" cy="130" rx="76" ry="76" fill="#f5dfb0" opacity="0.08" />
        <ellipse cx="120" cy="130" rx="52" ry="52" fill="#f27c9b" opacity="0.16" />
        <circle cx="120" cy="130" r="30" fill="#fff0df" opacity="0.86" />
        <path d="M0 202 Q120 174 240 206 L240 260 L0 260 Z" fill="#1b050e" opacity="0.9" />
        <circle cx="70" cy="70" r="1.8" fill="#ffe7be" opacity="0.8" />
        <circle cx="176" cy="84" r="2" fill="#ffc4d6" opacity="0.75" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 260" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="g-bloom" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4c1429" />
          <stop offset="50%" stopColor="#8d2d52" />
          <stop offset="100%" stopColor="#d98c7a" />
        </linearGradient>
      </defs>
      <rect width="240" height="260" fill="url(#g-bloom)" />
      <circle cx="64" cy="86" r="48" fill="#f9b8c8" opacity="0.22" />
      <circle cx="176" cy="174" r="58" fill="#f5dfb0" opacity="0.2" />
      <path
        d="M120 98c-16-20-48-14-48 12 0 26 48 52 48 52s48-26 48-52c0-26-32-32-48-12z"
        fill="none"
        stroke="#f5dfb0"
        strokeWidth="2.4"
        opacity="0.78"
      />
      <circle cx="120" cy="126" r="5" fill="#fff2de" opacity="0.9" />
    </svg>
  );
}

function PolaroidImage({ photo, fullView = false }) {
  const [failed, setFailed] = useState(false);

  if (photo.src && !failed) {
    return (
      <img
        src={photo.src}
        alt={photo.caption}
        loading="lazy"
        style={
          fullView
            ? { width: '100%', height: 'auto', maxHeight: '58dvh', objectFit: 'cover' }
            : { objectPosition: photo.objectPosition || '50% 35%' }
        }
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <PlaceholderArt theme={photo.theme} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          padding: '12px',
          background: 'linear-gradient(to top, rgba(16,4,9,0.52), transparent 55%)',
          color: 'rgba(255,244,236,0.88)',
          fontSize: '0.68rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          gap: '4px',
        }}
      >
        <Camera size={14} opacity={0.85} />
        <span>Your Photo</span>
      </div>
    </div>
  );
}

export default function GallerySection({ onNext }) {
  const [activePhoto, setActivePhoto] = useState(null);

  return (
    <motion.section
      className="story-stage"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -22 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="eyebrow">
        <Sparkles size={13} />
        Little Moments
        <Sparkles size={13} />
      </span>
      <h2 className="script-title">Our Polaroid Wall</h2>
      <p className="script-subtitle">
        Every snapshot with you is a memory my heart keeps forever.
      </p>

      <div className="polaroid-grid">
        {GALLERY_PHOTOS.map((photo, index) => (
          <motion.button
            key={photo.id}
            type="button"
            className="polaroid-card"
            style={{ transform: `rotate(${photo.tilt}deg)` }}
            onClick={() => setActivePhoto(photo)}
            initial={{ opacity: 0, y: 28, rotate: photo.tilt * 2 }}
            animate={{ opacity: 1, y: 0, rotate: photo.tilt }}
            transition={{
              delay: 0.14 + index * 0.1,
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            aria-label={`View memory: ${photo.caption}`}
          >
            <span className="polaroid-tape" aria-hidden="true" />
            <div className="polaroid-frame">
              <PolaroidImage photo={photo} />
            </div>
            <p className="polaroid-caption">{photo.caption}</p>
          </motion.button>
        ))}
      </div>

      <p className="polaroid-hint">Tap any Polaroid to peek closer ✨</p>

      <div className="btn-next-wrap">
        <button type="button" className="btn-primary" onClick={onNext}>
          Next ❤️
        </button>
      </div>

      <AnimatePresence>
        {activePhoto && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
          >
            <motion.div
              className="lightbox-polaroid"
              initial={{ scale: 0.86, opacity: 0, rotate: -2 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="lightbox-close"
                onClick={() => setActivePhoto(null)}
                aria-label="Close preview"
              >
                <X size={18} />
              </button>
              <div className="polaroid-frame">
                <PolaroidImage photo={activePhoto} fullView />
              </div>
              <p className="lightbox-caption">{activePhoto.caption}</p>
              <p className="lightbox-sub">
                {activePhoto.theme === 'rose-sunset' ? (
                  <Moon size={12} style={{ marginRight: 5, verticalAlign: -1 }} />
                ) : (
                  <Heart size={12} style={{ marginRight: 5, verticalAlign: -1 }} />
                )}
                {activePhoto.note}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
