import React from 'react';
import '../assets/styles/Expertise.scss';
import { expertise } from '../content';

function Expertise() {
  return (
    <section className="expertise" id="expertise">
      <div className="wrap">
        <h2>Expertise</h2>
        <div className="expertise-grid">
          {expertise.map(({ title, description, skills }) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              <ul>
                {skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Expertise;
