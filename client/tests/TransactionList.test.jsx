import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import TransactionList from '../src/components/transactions/TransactionList';
import { describe, it, expect, vi } from 'vitest';

describe('TransactionList Component', () => {
  const mockTransactions = [
    {
      _id: 'tx1',
      type: 'expense',
      amount: 450,
      category: 'Food',
      account: { name: 'Cash' },
      date: '2026-07-01T00:00:00.000Z',
      note: 'Grocery shopping',
    },
    {
      _id: 'tx2',
      type: 'income',
      amount: 50000,
      category: 'Salary',
      account: { name: 'Bank' },
      date: '2026-07-02T00:00:00.000Z',
      note: 'Monthly salary credit',
    },
  ];

  it('renders transactions list correctly', () => {
    render(
      <TransactionList
        transactions={mockTransactions}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        loading={false}
      />
    );

    expect(screen.getAllByText(/grocery shopping/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/monthly salary credit/i).length).toBeGreaterThan(0);
  });

  it('renders empty state when no transactions exist', () => {
    render(
      <TransactionList
        transactions={[]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        loading={false}
      />
    );

    expect(screen.getByText(/no transactions/i)).toBeInTheDocument();
  });

  it('triggers onEdit and onDelete callbacks', () => {
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    render(
      <TransactionList
        transactions={mockTransactions}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={false}
      />
    );

    const editBtns = screen.getAllByTitle(/edit/i);
    fireEvent.click(editBtns[0]);
    expect(handleEdit).toHaveBeenCalledWith(mockTransactions[0]);

    const deleteBtns = screen.getAllByTitle(/delete/i);
    fireEvent.click(deleteBtns[0]);
    expect(handleDelete).toHaveBeenCalledWith(mockTransactions[0]._id);
  });
});
