import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import SlotPicker from '../components/readings/SlotPicker';
import { getGlucoseStatus } from '../utils/glucose';
import { formatFriendlyDate, formatMonthTitle, shiftDate } from '../utils/date';

describe('glucose utils', () => {
  it('classifies Normal (70-140), Low (<70), High (141-250), and Very high (>250)', () => {
    expect(getGlucoseStatus(69)).toEqual({ key: 'caution', label: 'Low' });
    expect(getGlucoseStatus(70)).toEqual({ key: 'normal', label: 'Normal' });
    expect(getGlucoseStatus(140)).toEqual({ key: 'normal', label: 'Normal' });
    expect(getGlucoseStatus(141)).toEqual({ key: 'caution', label: 'High' });
    expect(getGlucoseStatus(251)).toEqual({ key: 'very-high', label: 'Very high' });
  });
});

describe('date utils', () => {
  it('formats dates, month titles, and shifts days cleanly', () => {
    expect(formatFriendlyDate('2026-11-01')).toBe('1 Nov 2026');
    expect(formatMonthTitle('2026-11')).toBe('Nov 2026');
    expect(shiftDate('2026-11-01', -1)).toBe('2026-10-31');
    expect(shiftDate('2026-02-28', 1)).toBe('2026-03-01');
  });
});

describe('Button component', () => {
  it('renders variant, size, and handles click', () => {
    const onClick = vi.fn();
    render(
      <Button variant="save" size="lg" onClick={onClick}>
        Save
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Save' });
    expect(btn).toHaveClass('btn', 'btn-save', 'btn-lg');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('ConfirmDialog component', () => {
  it('renders nothing when closed, and triggers confirm/cancel when open', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const { rerender } = render(
      <ConfirmDialog open={false} message="Are you sure?" onConfirm={onConfirm} onCancel={onCancel} />,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <ConfirmDialog open message="Are you sure?" onConfirm={onConfirm} onCancel={onCancel} />,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

describe('SlotPicker component', () => {
  it('marks filled slots as disabled and calls onChange for available slots', () => {
    const onChange = vi.fn();
    render(
      <SlotPicker value="after_breakfast" onChange={onChange} filledSlots={['morning']} />,
    );
    expect(screen.getByRole('button', { name: /Morning \(fasting\)/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /After lunch/i }));
    expect(onChange).toHaveBeenCalledWith('after_lunch');
  });
});
