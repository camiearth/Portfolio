import React from 'react';
import Navigation from './components/Navigation';
import Main from './components/Main';
import About from './components/About';
import Project from './components/Project';
import Timeline from './components/Timeline';
import Expertise from './components/Expertise';
import Contact from './components/Contact';
import Footer from './components/Footer';

function App() {
  return (
    <>
      <a className="skip-link" href="#about">
        Skip to content
      </a>
      <Navigation />
      <main>
        <Main />
        <About />
        <Project />
        <Timeline />
        <Expertise />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;
