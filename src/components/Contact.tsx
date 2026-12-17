import React from 'react';
import '../assets/styles/Contact.scss';
import { contact, profile } from '../content';

function Contact() {
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <h2>{contact.heading}</h2>
        <p>{contact.text}</p>
        <p className="contact-links">
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </p>
      </div>
    </section>
  );
}

export default Contact;
