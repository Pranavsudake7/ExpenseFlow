import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TransactionForm from '../src/components/transactions/TransactionForm';
import { describe, it, expect, vi } from 'vitest';

describe('TransactionForm Component', () => {
  const mockAccounts = [
    { _id: 'acc1', name: 'Main Checking', balance: 5000 },
    { _id: 'acc2', name: 'Cash Wallet', balance: 1000 },
  ];

  it('renders transaction form inputs correctly', () => {
    render(
      <TransactionForm
        accounts={mockAccounts}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByText(/income/i)).toBeInTheDocument();
    expect(screen.getByText(/expense/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
  });

  it('shows validation errors when submitting invalid amount', async () => {
    const handleSubmit = vi.fn();
    render(
      <TransactionForm
        accounts={mockAccounts}
        onSubmit={handleSubmit}
        onCancel={vi.fn()}
      />
    );

    const amountInput = screen.getByLabelText(/amount/i);
    fireEvent.change(amountInput, { target: { value: '-50' } });

    const submitBtn = screen.getByRole('button', { name: /add transaction/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  it('submits form with valid values', async () => {
    const handleSubmit = vi.fn();
    render(
      <TransactionForm
        accounts={mockAccounts}
        onSubmit={handleSubmit}
        onCancel={vi.fn()}
      />
    );

    const amountInput = screen.getByLabelText(/amount/i);
    fireEvent.change(amountInput, { target: { value: '250', valueAsNumber: 250 } });
    fireEvent.change(screen.getByLabelText(/account/i), { target: { value: 'acc1' } });
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Food' } });

    const submitBtn = screen.getByRole('button', { name: /add transaction/i });
    fireEvent.submit(submitBtn.closest('form'));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalled();
    });
  });
});
