import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import AmbientEffects from './components/AmbientEffects';
import MusicToggle from './components/MusicToggle';
import EnvelopeSection from './components/EnvelopeSection';
import ApologySection from './components/ApologySection';
import GallerySection from './components/GallerySection';
import FlipCardsSection from './components/FlipCardsSection';
import ForgivenessSection from './components/ForgivenessSection';
import FireworksSection from './components/FireworksSection';
import AdminPage from './pages/AdminPage';
import { musicPlayer } from './utils/musicPlayer';

const TOTAL_STEPS = 6;

function isAdminPath(pathname) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [step, setStep] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [userPausedMusic, setUserPausedMusic] = useState(false);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      musicPlayer.pause();
    };
  }, []);

  const navigateTo = (path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setPathname(path);
    }
    if (isAdminPath(path)) {
      musicPlayer.pause();
      setIsMusicPlaying(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMusic = async () => {
    try {
      const playing = await musicPlayer.toggle();
      setIsMusicPlaying(playing);
      if (!playing) {
        setUserPausedMusic(true);
      } else {
        setUserPausedMusic(false);
      }
    } catch {
      setIsMusicPlaying(false);
    }
  };

  const handleFirstInteract = async () => {
    if (!isMusicPlaying && !userPausedMusic) {
      try {
        const playing = await musicPlayer.play();
        setIsMusicPlaying(playing);
      } catch {
        // Autoplay blocked — user can press Play button manually
      }
    }
  };

  const goToStep = (nextStep) => {
    const clamped = Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep));
    setStep(clamped);
    setMaxVisited((prev) => Math.max(prev, clamped));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isAdminPath(pathname)) {
    return <AdminPage onNavigateHome={() => navigateTo('/')} />;
  }

  return (
    <>
      <AmbientEffects reducedDensity={step === 5} />

      <header className="top-bar">
        <div className="progress-dots" role="navigation" aria-label="Story progress">
          {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
            const isActive = idx === step;
            const isVisited = idx <= maxVisited;
            return (
              <button
                key={idx}
                type="button"
                className={`progress-dot ${
                  isActive
                    ? 'progress-dot--active'
                    : isVisited
                      ? 'progress-dot--visited'
                      : ''
                }`}
                onClick={() => isVisited && goToStep(idx)}
                disabled={!isVisited}
                aria-label={`Section ${idx + 1} of ${TOTAL_STEPS}`}
                aria-current={isActive ? 'step' : undefined}
              />
            );
          })}
        </div>

        <MusicToggle isPlaying={isMusicPlaying} onToggle={handleToggleMusic} />
      </header>

      <main className={`app-shell ${step === 5 ? 'app-shell--finale' : ''}`}>
        <AnimatePresence mode="wait">
          {step === 0 && (
            <EnvelopeSection
              key="envelope"
              onFirstInteract={handleFirstInteract}
              onNext={() => goToStep(1)}
            />
          )}
          {step === 1 && (
            <ApologySection key="apology" onNext={() => goToStep(2)} />
          )}
          {step === 2 && (
            <GallerySection key="gallery" onNext={() => goToStep(3)} />
          )}
          {step === 3 && (
            <FlipCardsSection key="flips" onNext={() => goToStep(4)} />
          )}
          {step === 4 && (
            <ForgivenessSection key="forgiveness" onNext={() => goToStep(5)} />
          )}
          {step === 5 && (
            <FireworksSection key="fireworks" onReplay={() => goToStep(0)} />
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
