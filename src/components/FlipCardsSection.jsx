import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';

const PROMISES = [
  {
    id: 'promise-1',
    numeral: 'I',
    frontTitle: 'My First Promise',
    text: 'We will stay together in 2027.',
  },
  {
    id: 'promise-2',
    numeral: 'II',
    frontTitle: 'Just Like Before',
    text: 'This year, we will be just like we used to be.',
  },
  {
    id: 'promise-3',
    numeral: 'III',
    frontTitle: 'Always Making Up',
    text: 'I will try my best so we never fight, and if we do, I will be the one to make it up to you.',
  },
];

export default function FlipCardsSection({ onNext }) {
  const [flipped, setFlipped] = useState({});

  const toggleCard = (id) => {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const revealedCount = PROMISES.filter((p) => flipped[p.id]).length;

  return (
    <motion.section
      className="story-stage story-stage--wide"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -22 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="eyebrow">
        <Sparkles size={13} />
        My Vows For 2027
        <Sparkles size={13} />
      </span>
      <h2 className="script-title">Three Promises to You</h2>
      <p className="script-subtitle">Tap each card to turn it over and read what I promise.</p>

      <div className="flip-grid">
        {PROMISES.map((card, index) => {
          const isFlipped = Boolean(flipped[card.id]);
          return (
            <motion.button
              key={card.id}
              type="button"
              className="flip-card-shell"
              onClick={() => toggleCard(card.id)}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + index * 0.1, duration: 0.55 }}
              aria-pressed={isFlipped}
              aria-label={
                isFlipped
                  ? card.text
                  : `${card.frontTitle}. Tap to reveal promise.`
              }
            >
              <motion.div
                className="flip-card-inner"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 180, damping: 20 }}
              >
                {/* Front Face */}
                <div className="flip-face flip-face--front">
                  <span className="flip-numeral">{card.numeral}</span>
                  <Heart size={20} color="#f27c9b" fill="rgba(242,124,155,0.32)" />
                  <span className="flip-front-title">{card.frontTitle}</span>
                  <span className="flip-front-hint">Tap to reveal</span>
                </div>

                {/* Back Face */}
                <div className="flip-face flip-face--back">
                  <Heart size={18} color="#b83b62" fill="#f27c9b" />
                  <p className="flip-promise-text">{card.text}</p>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: 'rgba(135, 42, 73, 0.65)',
                    }}
                  >
                    Promise {card.numeral}
                  </span>
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      <p className="flip-counter">
        {revealedCount === PROMISES.length
          ? 'All 3 promises unlocked ✨'
          : `${revealedCount} of ${PROMISES.length} promises revealed`}
      </p>

      <div className="btn-next-wrap">
        <button type="button" className="btn-primary" onClick={onNext}>
          Next ❤️
        </button>
      </div>
    </motion.section>
  );
}
