import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { useVault as useVaultType } from '@/hooks/useVault';

jest.mock('@/hooks/useVault', () => ({
  useVault: jest.fn(),
}));

const { DepositForm } = require('./DepositForm') as typeof import('./DepositForm');
const { useVault } = jest.requireMock('@/hooks/useVault') as {
  useVault: jest.MockedFunction<typeof useVaultType>;
};

describe('DepositForm', () => {
  const deposit = jest.fn();

  beforeEach(() => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    deposit.mockResolvedValue({ success: true });
    useVault.mockReturnValue({
      deposit,
      isLoading: false,
    } as ReturnType<typeof useVaultType>);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('disables submit until the entered amount is valid', () => {
    render(<DepositForm />);

    const amountInput = screen.getByLabelText(/amount/i);
    const submitButton = screen.getByRole('button', { name: /deposit into vault/i });

    expect(submitButton).toBeDisabled();

    fireEvent.change(amountInput, { target: { value: '0' } });

    expect(screen.getByRole('alert')).toHaveTextContent('Amount must be greater than 0 XLM.');
    expect(amountInput).toHaveAttribute('aria-invalid', 'true');
    expect(submitButton).toBeDisabled();

    fireEvent.change(amountInput, { target: { value: '12.5' } });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(amountInput).toHaveAttribute('aria-invalid', 'false');
    expect(submitButton).toBeEnabled();
  });

  it('submits a valid amount in atomic units', async () => {
    render(<DepositForm />);

    fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: '12.5' } });
    fireEvent.click(screen.getByRole('button', { name: /deposit into vault/i }));

    await waitFor(() => {
      expect(deposit).toHaveBeenCalledWith(BigInt(125000000));
    });
  });

  it('shows a decimal precision error', () => {
    render(<DepositForm />);

    fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: '1.12345678' } });

    expect(screen.getByRole('alert')).toHaveTextContent('Use at most 7 decimal places.');
    expect(screen.getByRole('button', { name: /deposit into vault/i })).toBeDisabled();
  });
});
