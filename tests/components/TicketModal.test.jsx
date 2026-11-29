import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TicketModal from '../../src/components/TicketModal.jsx';

const event = {
  id: 'film-night',
  title: 'Film night',
  kind: 'Screening',
  date: '2027-01-28T19:00:00',
  durationMinutes: 150,
  venue: 'Hall',
  city: 'Toronto',
  image: '/media/sample.jpg',
  imageAlt: '',
  tiers: [
    { id: 'general', name: 'General admission', priceCents: 2500 },
    { id: 'supporter', name: 'Supporter', priceCents: 5000 },
  ],
};

const reply = (data, ok = true) => vi.fn().mockResolvedValue({ ok, json: async () => data });

// The dialog moves focus to its first control on the next frame, as a person would see it.
const nextFrame = () => act(() => new Promise((resolve) => requestAnimationFrame(resolve)));

async function setup(ticketEvent = event) {
  const onClose = vi.fn();
  render(<TicketModal event={ticketEvent} onClose={onClose} />);
  await nextFrame();
  return { onClose, user: userEvent.setup() };
}

async function fillDetails(user) {
  await user.type(screen.getByLabelText('Name'), 'Sam Lee');
  await user.type(screen.getByLabelText('Email'), 'sam@example.com');
}

afterEach(() => vi.unstubAllGlobals());

describe('TicketModal', () => {
  it('renders nothing without an event', () => {
    render(<TicketModal event={null} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens as a labelled dialog with one ticket selected', async () => {
    await setup();
    expect(screen.getByRole('dialog', { name: 'Film night' })).toBeInTheDocument();
    expect(screen.getByLabelText('General admission quantity')).toHaveTextContent('1');
    expect(screen.getByText('1 ticket').nextElementSibling).toHaveTextContent('$25');
  });

  it('updates the total as tickets change', async () => {
    const { user } = await setup();
    await user.click(screen.getByRole('button', { name: 'Add one Supporter' }));
    await user.click(screen.getByRole('button', { name: 'Add one General admission' }));
    expect(screen.getByText('3 tickets')).toBeInTheDocument();
    expect(screen.getByText('3 tickets').nextElementSibling).toHaveTextContent('$100');
  });

  it('explains what is missing before submitting', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { user } = await setup();
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your name.');
    await user.type(screen.getByLabelText('Name'), 'Sam');
    await user.type(screen.getByLabelText('Email'), 'sam@');
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter an email address');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the order and shows the demo notice', async () => {
    const fetchMock = reply({ demo: true });
    vi.stubGlobal('fetch', fetchMock);
    const { user } = await setup();
    await fillDetails(user);
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }));

    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({
      eventId: 'film-night',
      name: 'Sam Lee',
      quantities: { general: 1, supporter: 0 },
    });
    expect(await screen.findByRole('status')).toHaveTextContent("Ticket sales aren't connected yet");
  });

  it('confirms free registrations with calendar options', async () => {
    vi.stubGlobal('fetch', reply({ registered: true }));
    const free = { ...event, free: true, tiers: [{ id: 'spot', name: 'Spot', priceCents: 0 }] };
    const { user } = await setup(free);
    await fillDetails(user);
    await user.click(screen.getByRole('button', { name: 'Register' }));

    const done = await screen.findByRole('status');
    expect(done).toHaveTextContent("You're in");
    expect(done).toHaveTextContent('sam@example.com');
    expect(within(done).getByRole('link', { name: /Google/ })).toHaveAttribute(
      'href',
      expect.stringContaining('calendar.google.com')
    );
  });

  it('shows server errors', async () => {
    vi.stubGlobal('fetch', reply({ error: 'This event is no longer available.' }, false));
    const { user } = await setup();
    await fillDetails(user);
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('This event is no longer available.');
  });

  it('moves focus into the dialog and closes on Escape', async () => {
    const { onClose, user } = await setup();
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});
