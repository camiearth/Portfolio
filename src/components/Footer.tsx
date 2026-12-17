import React from 'react';
import '../assets/styles/Footer.scss';
import { profile } from '../content';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p>© {profile.name}</p>
      </div>
    </footer>
  );
}

export default Footer;
