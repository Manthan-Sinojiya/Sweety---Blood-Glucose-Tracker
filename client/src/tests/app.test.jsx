import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import Dashboard from '../pages/Dashboard';
import ReadingForm from '../components/readings/ReadingForm';
import ReadingList from '../components/readings/ReadingList';
import ReportCard from '../components/reports/ReportCard';
import client from '../api/client';
import { buildReportLabel, formatFriendlyRange } from '../utils/date';

vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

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
    expect(buildReportLabel('2026-11-29', '2026-11-29')).toBe('Today (29 Nov 2026)');
  });

  it('shows plain date without "Today" for past dates', () => {
    expect(buildReportLabel('2026-11-01', '2026-11-29')).toBe('1 Nov 2026');
    expect(formatFriendlyRange('2026-11-01', '2026-11-01')).toBe('1 Nov – 1 Nov 2026');
  });

  it('handles January -> December cross-year range cleanly', () => {
    expect(formatFriendlyRange('2025-12-01', '2025-12-31')).toBe('1 Dec – 31 Dec 2025');
    expect(formatFriendlyRange('2025-12-15', '2026-01-10')).toBe('15 Dec 2025 – 10 Jan 2026');
  });
});

describe('Auth flows and route guards', () => {
  it('redirects logged-out user from /dashboard to /login', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<div>Dashboard Screen</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('redirects logged-in user from / to /dashboard', () => {
    localStorage.setItem('sweety_auth', JSON.stringify({
      token: 'jwt-123',
      user: { id: 1, name: 'Alice', email: 'alice@test.com' },
    }));
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<div>Dashboard Screen</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(screen.getByText('Dashboard Screen')).toBeInTheDocument();
  });

  it('shows Login error on 401 and redirects to /dashboard on success', async () => {
    client.post.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Wrong email or password.' } },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<div>Dashboard Screen</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alice@test.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrongpass1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log In' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Wrong email or password.');
    });

    client.post.mockResolvedValueOnce({
      data: { token: 'jwt-ok', user: { id: 1, name: 'Alice', email: 'alice@test.com' } },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log In' }));

    await waitFor(() => {
      expect(screen.getByText('Dashboard Screen')).toBeInTheDocument();
    });
  });

  it('validates Register password rules and redirects to /dashboard on success', async () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <AuthProvider>
          <Routes>
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<div>Dashboard Screen</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alice@test.com' } });
    fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: 'short' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Password must be 8+ chars with a letter and a number.');

    client.post
      .mockResolvedValueOnce({ data: { user: { id: 1, name: 'Alice', email: 'alice@test.com' } } })
      .mockResolvedValueOnce({ data: { token: 'jwt-ok', user: { id: 1, name: 'Alice', email: 'alice@test.com' } } });

    fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: 'Secret12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    await waitFor(() => {
      expect(screen.getByText('Dashboard Screen')).toBeInTheDocument();
    });
  });
});

describe('Skeleton loaders', () => {
  it('shows aria-busy skeletons while loading and removes them after data arrives', async () => {
    localStorage.setItem('sweety_auth', JSON.stringify({
      token: 'jwt-ok',
      user: { id: 1, name: 'Alice', email: 'alice@test.com' },
    }));

    let resolveFetch;
    const pending = new Promise((res) => { resolveFetch = res; });
    client.get.mockReturnValue(pending);

    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <Dashboard />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('.skeleton').length).toBeGreaterThan(0);

    resolveFetch({
      data: {
        data: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
        monthToDate: { count: 0, highest: null, lowest: null, average: null },
      },
    });

    await waitFor(() => {
      expect(container.querySelectorAll('.skeleton').length).toBe(0);
    });
  });
});
