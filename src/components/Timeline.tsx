import React from 'react';
import '../assets/styles/Timeline.scss';
import { experience } from '../content';

function Timeline() {
  return (
    <section className="experience" id="experience">
      <div className="wrap">
        <h2>Experience</h2>
        <ol>
          {experience.map(({ period, title, place, description }) => (
            <li key={title}>
              <p className="experience-period">{period}</p>
              <div>
                <h3>{title}</h3>
                <p className="experience-place">{place}</p>
              </div>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default Timeline;
