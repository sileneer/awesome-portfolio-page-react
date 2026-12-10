import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NotFoundPage from './NotFoundPage';
import navigation from '../../data/navigation.json';

const show = (path = '/no-such-page') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <NotFoundPage data={{ navigation }} />
    </MemoryRouter>,
  );

test('explains which URL was not found', () => {
  show('/blgo');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found');
  expect(screen.getByText(/There is no page at \/blgo\./)).toBeInTheDocument();
});

test('offers a way home and links to every other page from navigation.json', () => {
  show();
  expect(screen.getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/');
  navigation.menuItems
    .filter((item) => item.path !== '/')
    .forEach((item) => {
      expect(screen.getByRole('link', { name: item.name })).toHaveAttribute('href', item.path);
    });
});
