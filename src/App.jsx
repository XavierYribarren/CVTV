import { useRef, useState, useEffect } from 'react';
import { LinkedInIcon, GlobeIcon } from './icons';
import './App.css';

const DESIGN_W = 1920;
const DESIGN_H = 1080;

function App() {
  const videoRef = useRef(null);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [scale, setScale] = useState(1);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showLinks, setShowLinks] = useState(false);

  const handlePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      await video.play().catch(() => {});
      setOverlayVisible(false);
      // OPTIONAL: try to lock landscape (Android+Fullscreen/PWA only)
      try {
        if (isMobile && document.fullscreenElement == null) {
          await document.documentElement.requestFullscreen();
        }
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape');
        }
      } catch (_) {
        // iOS/Safari or non-allowed contexts will just ignore
      }
    } else {
      video.pause();
    }
  };

  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');

    const calc = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      const portrait = mq.matches;

      setIsPortrait(isMobile && portrait);

      const scaleX = window.innerWidth / DESIGN_W;
      const scaleY = window.innerHeight / DESIGN_H;

      const desktopScale = Math.max(scaleX, scaleY);
      const mobileScale = Math.min(scaleX, scaleY);

      setScale(isMobile ? mobileScale : desktopScale);
    };

    calc();
    const onResize = () => requestAnimationFrame(calc);

    window.addEventListener('resize', onResize);
    mq.addEventListener?.('change', calc);

    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener?.('change', calc);
    };
  }, []);

  useEffect(() => {
    const onVis = () => {
      const v = videoRef.current;
      if (document.hidden && v && !v.paused) v.pause();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const hasShown = { current: false };

    const reveal = () => {
      if (!hasShown.current && v.currentTime >= 90) {
        hasShown.current = true;
        setShowLinks(true);
      }
    };

    const onTimeUpdate = reveal;

    const onSeeked = () => {
      // If they’ve been shown once, keep them shown even if user scrubs back.
      if (hasShown.current) setShowLinks(true);
      else if (v.currentTime >= 90) {
        hasShown.current = true;
        setShowLinks(true);
      } else setShowLinks(false);
    };

    const onPlay = () => {
      if (hasShown.current) setShowLinks(true);
      else if (v.currentTime < 90) setShowLinks(false);
    };

    // Important: do NOT hide on ended — keep links visible
    const onEnded = () => {
      if (hasShown.current) setShowLinks(true);
    };

    v.addEventListener('timeupdate', onTimeUpdate);
    v.addEventListener('seeked', onSeeked);
    v.addEventListener('play', onPlay);
    v.addEventListener('ended', onEnded);

    // initial check
    reveal();

    return () => {
      v.removeEventListener('timeupdate', onTimeUpdate);
      v.removeEventListener('seeked', onSeeked);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('ended', onEnded);
    };
  }, []);

  return (
    <div className='viewport'>
      {isPortrait && (
        <div className='rotate-overlay'>
          <div className='rotate-card'>
            <div className='phone-icon' />
            <p>Please rotate your device</p>
          </div>
        </div>
      )}

      <div
        className='app'
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
        aria-hidden={isPortrait}
      >
        <div className='background'>
          <img
            src='/tv_render.png'
            alt='3D TV render'
            className='background-image'
          />
        </div>

        <div className={`video-container ${!overlayVisible ? 'visible' : ''}`}>
          <video
            ref={videoRef}
            className='video-player'
            controls
            playsInline
            webkit-playsinline='true'
            poster='/poster.jpg'
          >
            <source src='/CV_Video_web.mp4' type='video/mp4' />
          </video>
        </div>

        {overlayVisible && (
          <div className='overlay'>
            <div className='overlay-content'>
              {/* <h1 className='overlay-title'>Barren</h1>
              <p className='overlay-subtitle'>Creative Developer</p> */}
              <button className='overlay-btn' onClick={handlePlay}>
                ▶ Play 
              </button>
            </div>
          </div>
        )}
      </div>
      {showLinks && (
        <div className={`links-overlay ${isMobile ? 'mobile' : 'desktop'}`}>
          <a
            href='https://www.linkedin.com/in/xavier-yribarren'
            target='_blank'
            rel='noopener noreferrer'
            className={`pill linkedin sine-glow ${isMobile ? 'mobile' : ''}`}
            aria-label='Open LinkedIn'
          >
            <LinkedInIcon className='icon' />
          </a>
          <a
            href='https://barren.fr'
            target='_blank'
            rel='noopener noreferrer'
            className={` pill website sine-glow  ${isMobile ? 'mobile' : ''}`}
            aria-label='Open website'
          >
            <GlobeIcon className='icon' />
          </a>
        </div>
      )}
    </div>
  );
}
export default App;
