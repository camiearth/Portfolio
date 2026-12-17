import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/national-park';
import '@fontsource-variable/literata';
import './index.scss';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
