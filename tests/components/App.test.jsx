// Smoke test: every route renders inside the layout with exactly one main heading.
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App.jsx';
import { posts } from '../../src/content/posts.js';

const routes = [
  '/',
  '/events',
  '/impact',
  '/projects',
  '/donate',
  '/volunteer',
  '/blog',
  `/blog/${posts[0].slug}`,
  '/thank-you?type=donation',
  '/no-such-page',
];

describe('routes', () => {
  it.each(routes)('%s renders', async (path) => {
    const error = vi.spyOn(console, 'error');
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    );
    const headings = await screen.findAllByRole('heading', { level: 1 }, { timeout: 4000 });
    expect(headings).toHaveLength(1);
    expect(screen.getByRole('navigation', { name: /main/i })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.queryByText(/something went wrong/i)).not.toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
  });
});
