import { useRef, useState, useEffect } from "react";
import "./App.css";

function App() {
  const videoRef = useRef(null);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [scale, setScale] = useState(1);
  const handlePlay = () => {
    const video = videoRef.current;
    if (video.paused) {
      video.play();
      setOverlayVisible(false);
    } else {
      video.pause();
    }
  };
 useEffect(() => {
    const calculateScale = () => {
      const scaleX = window.innerWidth / 1920;
      const scaleY = window.innerHeight / 1080;
      const newScale = Math.max(scaleX, scaleY);
      setScale(newScale);
    };

    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, []);
  // Pause the video when the tab loses focus
  useEffect(() => {
    const handleVisibilityChange = () => {
      const video = videoRef.current;
      if (!video) return;

      if (document.hidden && !video.paused) {
        video.pause();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [overlayVisible]);

  return (
        <div className="viewport">
      <div className="app" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        {/* <div className="scene"> */}
      {/* === Background Image that Zooms In === */}
      <div className="background">
        <img src="/tv_render.png" alt="3D TV render" className="background-image" />
      </div>

      {/* === Video inside TV === */}
      <div className={`video-container ${!overlayVisible ? "visible" : ""}`}>
        <video
          ref={videoRef}
          className="video-player"
          onPlay={() => setOverlayVisible(false)}
          controls
          poster="/poster.jpg"
        >
          <source src="/CV_Video_web.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      {/* === Overlay (intro) === */}
      {overlayVisible && (
        <div className="overlay">
          <div className="overlay-content">
            <h1 className="overlay-title">Barren</h1>
            <p className="overlay-subtitle">Creative Developer</p>
            <button className="overlay-btn" onClick={handlePlay}>
              ▶ Play Video CV
            </button>
          </div>
        </div>
      )}</div>
     </div>
    
  );
}

export default App;
