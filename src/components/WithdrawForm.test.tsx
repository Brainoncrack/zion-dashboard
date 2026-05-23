import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { useVault as useVaultType } from '@/hooks/useVault';

jest.mock('@/hooks/useVault', () => ({
  useVault: jest.fn(),
}));

const { WithdrawForm } = require('./WithdrawForm') as typeof import('./WithdrawForm');
const { useVault } = jest.requireMock('@/hooks/useVault') as {
  useVault: jest.MockedFunction<typeof useVaultType>;
};

describe('WithdrawForm', () => {
  const withdraw = jest.fn();

  beforeEach(() => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    withdraw.mockResolvedValue({ success: true });
    useVault.mockReturnValue({
      withdraw,
      isLoading: false,
      balance: BigInt(15000000),
    } as ReturnType<typeof useVaultType>);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('rejects amounts above the available balance', () => {
    render(<WithdrawForm />);

    const amountInput = screen.getByLabelText(/amount/i);
    const submitButton = screen.getByRole('button', { name: /withdraw from vault/i });

    fireEvent.change(amountInput, { target: { value: '2' } });

    expect(screen.getByRole('alert')).toHaveTextContent('Amount exceeds available balance.');
    expect(amountInput).toHaveAttribute('aria-invalid', 'true');
    expect(submitButton).toBeDisabled();
  });

  it('uses the max balance and submits atomic units', async () => {
    render(<WithdrawForm />);

    const amountInput = screen.getByLabelText(/amount/i);

    fireEvent.click(screen.getByRole('button', { name: /max/i }));

    expect(amountInput).toHaveValue(1.5);
    expect(screen.getByRole('button', { name: /withdraw from vault/i })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: /withdraw from vault/i }));

    await waitFor(() => {
      expect(withdraw).toHaveBeenCalledWith(BigInt(15000000));
    });
  });
});
