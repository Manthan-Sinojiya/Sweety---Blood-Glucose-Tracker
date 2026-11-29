import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ReadingForm from '../components/readings/ReadingForm';
import Dashboard from '../pages/Dashboard';
import client from '../api/client';
import { todayLocal } from '../utils/date';

vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

describe('ReadingForm validation & submission', () => {
  it('shows "Please enter a glucose value." when value is empty', () => {
    const onSuccess = vi.fn();
    render(
      <ReadingForm
        selectedDate={todayLocal()}
        filledSlots={[]}
        onSuccess={onSuccess}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save Reading' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('shows "Value must be between 40 and 600 mg/dl." for 39 and 601', () => {
    const onSuccess = vi.fn();
    render(
      <ReadingForm
        selectedDate={todayLocal()}
        filledSlots={[]}
        onSuccess={onSuccess}
      />,
    );

    const input = screen.getByLabelText('Blood sugar (mg/dl)');

    fireEvent.change(input, { target: { value: '39' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Reading' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');

    fireEvent.change(input, { target: { value: '601' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Reading' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('blocks future dates with "Date cannot be in the future."', () => {
    const onSuccess = vi.fn();
    render(
      <ReadingForm
        selectedDate={todayLocal()}
        filledSlots={[]}
        onSuccess={onSuccess}
      />,
    );

    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2099-01-01' } });
    fireEvent.change(screen.getByLabelText('Blood sugar (mg/dl)'), { target: { value: '110' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Reading' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Date cannot be in the future.');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('calls API with correct data on valid input', async () => {
    const today = todayLocal();
    localStorage.setItem('sweety_auth', JSON.stringify({
      token: 'fake-jwt',
      user: { id: 1, name: 'Test User', email: 'test@example.com' },
    }));

    client.get.mockResolvedValue({
      data: { data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } },
    });
    client.post.mockResolvedValue({
      data: { reading: { id: 10, reading_date: today, slot: 'after_lunch', value: 125 } },
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <Dashboard />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => expect(client.get).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: /After lunch/i }));
    fireEvent.change(screen.getByLabelText('Blood sugar (mg/dl)'), { target: { value: '125' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Reading' }));

    await waitFor(() => {
      expect(client.post).toHaveBeenCalledWith('/readings', {
        date: today,
        slot: 'after_lunch',
        value: 125,
      });
    });

    expect(screen.getByRole('status')).toHaveTextContent('Reading saved ✓');
  });

  it('displays server duplicate-slot and max-4-readings errors under the form', async () => {
    const today = todayLocal();
    const onSuccessDup = vi.fn().mockRejectedValue({
      response: { data: { message: 'You already have an After lunch reading for this date.' } },
    });

    const emptySlots = [];
    const { rerender } = render(
      <ReadingForm
        selectedDate={today}
        filledSlots={emptySlots}
        onSuccess={onSuccessDup}
      />,
    );

    fireEvent.change(screen.getByLabelText('Blood sugar (mg/dl)'), { target: { value: '120' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Reading' }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('You already have an After lunch reading for this date.');
    });

    const onSuccessMax = vi.fn().mockRejectedValue({
      response: { data: { message: 'You can add only 4 readings per day.' } },
    });
    rerender(
      <ReadingForm
        selectedDate={today}
        filledSlots={emptySlots}
        onSuccess={onSuccessMax}
      />,
    );
    fireEvent.change(screen.getByLabelText('Blood sugar (mg/dl)'), { target: { value: '120' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Reading' }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('You can add only 4 readings per day.');
    });
  });
});
