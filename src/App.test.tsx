import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';
import { profile, sections } from './content';

test('shows the name and links every menu item to a section', () => {
  const { container } = render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(profile.name);
  sections.forEach(({ id }) => {
    expect(container.querySelector(`nav a[href="#${id}"]`)).toBeInTheDocument();
    expect(container.querySelector(`section#${id}`)).toBeInTheDocument();
  });
});
