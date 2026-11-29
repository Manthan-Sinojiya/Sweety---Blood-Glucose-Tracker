import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Home from '../pages/Home';
import Login from '../pages/Login';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';
import ReportCard from '../components/ReportCard';
import { getDailyTitle, formatFriendlyRange } from '../helpers/dateLabels';

beforeEach(() => {
  localStorage.clear();
});

describe('Home page', () => {
  it('shows Sweety landing sections, hero headline, Get Started and Login buttons', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <Home />
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(screen.getByText('Track your blood sugar, the easy way')).toBeInTheDocument();
    expect(screen.getByText('4 readings a day')).toBeInTheDocument();
    expect(screen.getByText('Daily and monthly reports')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Get Started' })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('link', { name: 'Create Free Account' })).toHaveAttribute('href', '/register');
    expect(screen.getAllByRole('link', { name: 'Login' })[0]).toHaveAttribute('href', '/login');
    expect(screen.getByText('© 2026 Sweety')).toBeInTheDocument();
  });
});

describe('Login page', () => {
  it('renders clear labels, Show/Hide password toggle, and Log In button', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </MemoryRouter>,
    );
    const pwInput = screen.getByLabelText('Password');
    expect(pwInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(pwInput).toHaveAttribute('type', 'text');

    expect(screen.getByRole('button', { name: 'Log In' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/register');
  });
});

describe('ReadingForm', () => {
  it('renders 4 slot buttons, Blood sugar (mg/dl) input, hint, and Save Reading button', () => {
    render(
      <ReadingForm
        selectedDate="2026-10-15"
        filledSlots={['morning']}
        onSuccess={vi.fn()}
      />,
    );
    expect(screen.getByText("Add today's reading")).toBeInTheDocument();
    expect(screen.getByLabelText('Blood sugar (mg/dl)')).toBeInTheDocument();
    expect(screen.getByText('Normal range: 70–140')).toBeInTheDocument();

    const morningBtn = screen.getByRole('button', { name: /Morning \(fasting\)/i });
    expect(morningBtn).toBeDisabled();

    const saveBtn = screen.getByRole('button', { name: 'Save Reading' });
    fireEvent.click(saveBtn);
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');
  });
});

describe('ReadingList', () => {
  it('shows friendly empty state when there are no readings', () => {
    render(<ReadingList readings={[]} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('No readings yet. Add your first one above.')).toBeInTheDocument();
  });

  it('shows colour-coded text labels for Normal, High, and Very high', () => {
    render(
      <ReadingList
        readings={[
          { id: 1, slot: 'morning', value: 95 },
          { id: 2, slot: 'after_lunch', value: 180 },
          { id: 3, slot: 'after_dinner', value: 280 },
        ]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByText('Normal')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Very high')).toBeInTheDocument();
  });
});

describe('ReportCard', () => {
  it('renders friendly date range, plain labels, and empty state', () => {
    render(
      <ReportCard
        title="This month so far"
        report={{ from: '2026-10-01', to: '2026-10-15', count: 5, highest: 160, lowest: 85, average: 118.2 }}
      />,
    );
    expect(screen.getByText('This month so far')).toBeInTheDocument();
    expect(screen.getByText('1 Oct – 15 Oct 2026')).toBeInTheDocument();
    expect(screen.getByText('Readings taken')).toBeInTheDocument();

    render(
      <ReportCard
        title="Last month"
        report={{ from: '2026-09-01', to: '2026-09-30', count: 0, highest: null, lowest: null, average: null }}
      />,
    );
    expect(screen.getByText('No readings for this period yet.')).toBeInTheDocument();
  });
});

describe('dateLabels helper', () => {
  it('shows "Today (<date>)" when selected date equals today', () => {
    expect(getDailyTitle('2026-11-29', '2026-11-29')).toBe('Today (29 Nov 2026)');
  });

  it('shows plain date without "Today" for past dates', () => {
    expect(getDailyTitle('2026-11-01', '2026-11-29')).toBe('1 Nov 2026');
    expect(formatFriendlyRange('2026-11-01', '2026-11-01')).toBe('1 Nov – 1 Nov 2026');
  });

  it('handles January -> December cross-year range cleanly', () => {
    expect(formatFriendlyRange('2025-12-01', '2025-12-31')).toBe('1 Dec – 31 Dec 2025');
    expect(formatFriendlyRange('2025-12-15', '2026-01-10')).toBe('15 Dec 2025 – 10 Jan 2026');
  });
});
