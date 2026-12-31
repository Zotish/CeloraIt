'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import { CELORA_PROJECTS } from '@/data/projects';

const MENU_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects', count: CELORA_PROJECTS.length },
  { id: 'tech-stack', label: 'Tech Stack' },
  { id: 'delivery-pod', label: 'Delivery Pods' },
  { id: 'team', label: 'Team' },
  { id: 'estimator', label: 'Scope Calculator' },
];

const SECTION_IDS = ['hero', ...MENU_LINKS.map((link) => link.id), 'contact'];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const dockRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(100, Math.round((window.scrollY / scrollable) * 100)) : 0);

      const position = window.scrollY + 140;
      const current = SECTION_IDS.find((id) => {
        const section = document.getElementById(id);
        return section && position >= section.offsetTop && position < section.offsetTop + section.offsetHeight;
      });
      if (current) setActiveSection(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!dockRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <>
      <header className="topbar">
        <Link href="#hero" className="topbar-brand" aria-label="CeloraIT home">
          <Logo height={36} />
          <span>
            Celora<span className="topbar-brand-accent">IT</span>
          </span>
        </Link>
        <Link href="#contact" className="pill pill-dark pill-sm">
          <span className="pill-label" data-label="Get In Touch">
            Get In Touch
          </span>
        </Link>
      </header>

      <div className={`dock-backdrop ${isOpen ? 'is-open' : ''}`} aria-hidden="true" />

      <div className={`dock ${isOpen ? 'is-open' : ''}`} ref={dockRef}>
        <div className="dock-bar">
          <Link href="#hero" className="dock-brand" aria-label="Back to top" onClick={close}>
            <Logo height={28} />
          </Link>
          <span className="dock-progress" aria-hidden="true">
            {progress}%
          </span>
          <button
            type="button"
            className="dock-toggle"
            ref={toggleRef}
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="site-menu"
          >
            <span className="dock-icon" aria-hidden="true" />
            {isOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <nav className="dock-panel" id="site-menu" aria-label="Main">
          <ul className="dock-links">
            {MENU_LINKS.map((link) => (
              <li key={link.id}>
                <Link
                  href={`#${link.id}`}
                  className={`dock-link ${activeSection === link.id ? 'is-active' : ''}`}
                  onClick={close}
                >
                  {link.label}
                  {link.count ? <sup>{link.count}</sup> : null}
                </Link>
              </li>
            ))}
          </ul>
          <div className="dock-footer">
            <Link href="#contact" className="pill pill-dark pill-sm" onClick={close}>
              <span className="pill-label" data-label="Get In Touch">
                Get In Touch
              </span>
            </Link>
            <a href="mailto:info@celorait.com" className="dock-email">
              info@celorait.com
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
