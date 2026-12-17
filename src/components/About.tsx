import React from 'react';
import '../assets/styles/About.scss';
import portrait from '../assets/images/camilla.jpeg';
import { about, profile } from '../content';

function About() {
  return (
    <section className="about" id="about">
      <div className="wrap">
        <div className="about-grid">
          <img className="about-portrait" src={portrait} alt={profile.name} width="800" height="800" />
          <div className="about-text">
            <h2>{about.heading}</h2>
            {about.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <div className="about-education">
            <h3>Education</h3>
            <ul>
              {about.education.map(({ title, place }) => (
                <li key={title}>
                  <strong>{title}</strong>
                  <span>{place}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
