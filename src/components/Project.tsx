import React from 'react';
import '../assets/styles/Project.scss';
import vibraclip from '../assets/images/vibraclip.png';
import airaware from '../assets/images/airaware.jpg';
import knowledgeGraph from '../assets/images/knowledge-graph.jpg';
import drugScreening from '../assets/images/drug-screening.jpg';
import { featuredProject, ProjectLink, projects } from '../content';

const images = { airaware, knowledgeGraph, drugScreening };

function Links({ links, project }: { links: ProjectLink[]; project: string }) {
  if (links.length === 0) return null;
  return (
    <p className="project-links">
      {links.map(({ label, href }) => (
        <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label}: ${project}`}>
          {label}
        </a>
      ))}
    </p>
  );
}

function Project() {
  return (
    <section className="projects" id="projects">
      <div className="wrap">
        <h2>Projects</h2>

        <article className="project-featured">
          <img src={vibraclip} alt="VibraCLIP logo: a vibrating molecule turning into a spectrum" width="770" height="729" />
          <div>
            <h3>{featuredProject.title}</h3>
            <p className="project-summary">{featuredProject.summary}</p>
            <p>{featuredProject.description}</p>
            <Links links={featuredProject.links} project={featuredProject.title} />
          </div>
        </article>

        <div className="project-grid">
          {projects.map(({ key, title, description, links }) => (
            <article key={key}>
              <img src={images[key]} alt="" width="900" height="900" loading="lazy" />
              <h3>{title}</h3>
              <p>{description}</p>
              <Links links={links} project={title} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Project;
