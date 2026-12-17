import React, { useEffect, useState } from 'react';
import '../assets/styles/Navigation.scss';
import { profile, sections } from '../content';

function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [showName, setShowName] = useState(false);

  // Mark the section that crosses the middle of the screen.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting) setActive(id);
          else setActive((current) => (current === id ? '' : current));
        }),
      { rootMargin: '-55% 0px -44% 0px' }
    );
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // The name appears in the bar once the large one has scrolled away.
  useEffect(() => {
    const title = document.querySelector('#home h1');
    if (!title || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setShowName(!entry.isIntersecting), {
      rootMargin: '-64px 0px 0px 0px',
    });
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="site-header">
      <div className="wrap site-header-row">
        <a className={showName ? 'site-name' : 'site-name is-hidden'} href="#home" onClick={() => setOpen(false)}>
          {profile.name}
        </a>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="site-menu" className={open ? 'is-open' : ''} aria-label="Main">
          {sections.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? 'true' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Navigation;
