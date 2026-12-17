import React, { useEffect, useRef } from 'react';
import '../assets/styles/Main.scss';
import forest from '../assets/videos/forest.mp4';
import forestSmall from '../assets/videos/forest-small.mp4';
import poster from '../assets/images/forest-poster.jpg';
import { profile } from '../content';
import Treeline from './Treeline';

function Main() {
  const video = useRef<HTMLVideoElement>(null);

  // Load the video only where it helps: people who ask for less motion or less
  // data keep the still picture, and phones get a smaller file.
  useEffect(() => {
    const el = video.current;
    if (!el || !window.matchMedia) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const still =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || connection?.saveData;
    if (still) return;
    el.src = window.matchMedia('(max-width: 700px)').matches ? forestSmall : forest;
    el.play().catch(() => undefined);
  }, []);

  return (
    <section className="hero" id="home">
      <video ref={video} className="hero-video" poster={poster} muted loop playsInline aria-hidden="true" />
      <div className="hero-text wrap">
        <h1>{profile.name}</h1>
        <p className="hero-role">{profile.role}</p>
        <p className="hero-intro">{profile.intro}</p>
        <p className="hero-actions">
          <a className="button" href="#projects">
            See my projects
          </a>
          <a className="button button-quiet" href="#contact">
            Get in touch
          </a>
        </p>
      </div>
      <Treeline />
    </section>
  );
}

export default Main;
