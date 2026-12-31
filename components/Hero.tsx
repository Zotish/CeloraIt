'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isInView, setIsInView] = useState(true);

  // Visitors who ask their device for less motion start on the still image.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setIsPlaying(!query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const isRunning = isPlaying && isInView;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!isRunning) {
      video.pause();
      return;
    }
    // React does not render the muted attribute, and browsers only autoplay muted video.
    video.muted = true;
    video.play().catch(() => {
      // Autoplay was blocked (for example by a battery saver): the poster image stays visible.
    });
  }, [isRunning]);

  // Let the video drift slightly slower than the page while the hero scrolls away.
  useEffect(() => {
    if (!isRunning) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      videoRef.current?.style.setProperty('transform', `translate3d(0, ${window.scrollY * 0.18}px, 0)`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [isRunning]);

  return (
    <section id="hero" className="hero" ref={sectionRef}>
      <div className="hero-media" aria-hidden="true">
        <video ref={videoRef} poster="/assets/hero-poster.jpg" muted loop playsInline preload="auto" tabIndex={-1}>
          <source src="/assets/hero-loop.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="hero-content">
        <h1 className="hero-title hero-rise">We turn business ideas into real software and automation</h1>

        <p className="hero-description hero-rise">
          CeloraIT designs and builds SaaS platforms, ERP systems, mobile apps and AI automation for startups and
          growing businesses.
        </p>

        <div className="hero-actions hero-rise">
          <Link href="#projects" className="pill pill-dark">
            <span className="pill-label" data-label="Explore Flagship Projects">
              Explore Flagship Projects
            </span>
          </Link>
          <Link href="#delivery-pod" className="pill pill-light">
            <span className="pill-label" data-label="Build Your Own Tech Team">
              Build Your Own Tech Team
            </span>
          </Link>
        </div>
      </div>

      <button
        type="button"
        className="hero-motion-toggle"
        onClick={() => setIsPlaying((playing) => !playing)}
        aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={isPlaying ? 'M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z' : 'M4 2.5l9 5.5-9 5.5z'} />
        </svg>
      </button>
    </section>
  );
}
