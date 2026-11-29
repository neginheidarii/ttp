import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Volunteer from '../../src/pages/Volunteer.jsx';

const renderPage = () =>
  render(
    <MemoryRouter>
      <Volunteer />
    </MemoryRouter>
  );

afterEach(() => vi.unstubAllGlobals());

describe('Volunteer page', () => {
  it('has a single main heading', () => {
    renderPage();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it("ticks a role's services when someone says they're interested", async () => {
    const user = userEvent.setup();
    renderPage();
    const [first] = screen.getAllByRole('button', { name: /I'm interested/ });
    await user.click(first);
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('checkbox', { name: 'Event support' })).toBeChecked();

    await user.click(first);
    expect(screen.getByRole('checkbox', { name: 'Event support' })).not.toBeChecked();
  });

  it('asks for a role before sending', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText(/Full name/), 'Sam Lee');
    await user.type(screen.getByLabelText('Email'), 'sam@example.com');
    await user.click(screen.getByRole('button', { name: /Send application/ }));
    expect(screen.getByRole('alert')).toHaveTextContent(/at least one/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
