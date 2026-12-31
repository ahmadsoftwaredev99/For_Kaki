import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function EnvelopeSection({ onNext, onFirstInteract }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    if (!isOpen) {
      setIsOpen(true);
      onFirstInteract?.();
    }
  };

  return (
    <motion.section
      className="story-stage"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -22 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.span
        className="eyebrow"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Sparkles size={13} />
        A Private Letter
        <Sparkles size={13} />
      </motion.span>

      <motion.h1
        className="script-title"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.7 }}
      >
        Zainab, I have something for you...
      </motion.h1>

      <div className="envelope-scene">
        <motion.button
          type="button"
          className={`envelope-button ${isOpen ? 'envelope-button--open' : ''}`}
          onClick={handleOpen}
          aria-label={isOpen ? 'Opened letter for Zainab' : 'Tap to open the envelope'}
          animate={
            isOpen
              ? { y: 0, rotate: 0, scale: 1 }
              : { y: [0, -7, 0], rotate: [0, -0.6, 0.6, 0] }
          }
          transition={
            isOpen
              ? { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
              : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <div className="envelope-shadow" aria-hidden="true" />
          <div className="envelope-body">
            {/* Rising Letter Inside */}
            <div className="envelope-letter">
              <span className="envelope-letter__script">My dearest Zainab,</span>
              <p className="envelope-letter__body">
                Before 2026 ends, there are a few words my heart needs you to read.
              </p>
            </div>

            {/* Pocket Flaps */}
            <div className="envelope-pocket" aria-hidden="true">
              <div className="envelope-flap-left" />
              <div className="envelope-flap-right" />
              <div className="envelope-flap-bottom" />
            </div>

            {/* Gold Diagonal Trim */}
            <svg
              className="envelope-gold-trim"
              viewBox="0 0 330 224"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="224"
                x2="165"
                y2="108"
                stroke="rgba(230,194,128,0.28)"
                strokeWidth="1.2"
              />
              <line
                x1="330"
                y1="224"
                x2="165"
                y2="108"
                stroke="rgba(230,194,128,0.28)"
                strokeWidth="1.2"
              />
            </svg>

            {/* Top Folding Flap */}
            <div className="envelope-flap-top" aria-hidden="true">
              <div className="envelope-flap-top__face" />
            </div>

            {/* Wax Seal */}
            <div className="wax-seal" aria-hidden="true">
              Z
            </div>
          </div>
        </motion.button>

        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.p
              key="hint"
              className="tap-hint tap-hint--pulse"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
            >
              Tap to open
            </motion.p>
          ) : (
            <motion.div
              key="open-action"
              className="btn-next-wrap"
              style={{ marginTop: 34 }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <button type="button" className="btn-primary" onClick={onNext}>
                Next ❤️
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
