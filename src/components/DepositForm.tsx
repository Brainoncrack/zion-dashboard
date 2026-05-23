import React, { useState } from 'react';
import { useVault } from '@/hooks/useVault';
import { ArrowUpCircle, Loader2 } from 'lucide-react';
import { validateXlmAmount } from '@/utils/amountValidation';

/**
 * DepositForm Component
 * 
 * Provides a user interface for depositing XLM into the Protox vault.
 * Handles amount validation, conversion to atomic units, and transaction submission.
 */
export const DepositForm: React.FC = () => {
  // Local state for the input amount as a string to handle decimal points easily
  const [amount, setAmount] = useState<string>('');
  
  // Access vault actions and state via custom hook
  const { deposit, isLoading } = useVault();
  const validation = validateXlmAmount(amount);
  const showError = amount.trim().length > 0 && !validation.isValid;
  const amountHelperId = 'deposit-amount-helper';
  const amountErrorId = 'deposit-amount-error';
  const submitDisabled = isLoading || !validation.isValid;

  /**
   * Handles the form submission event.
   * Validates the input, converts to BigInt, and triggers the deposit.
   * @param e React Form Event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    // Prevent default form submission behavior (page refresh)
    e.preventDefault();
    
    if (!validation.isValid) return;
    
    try {
      // Execute the deposit transaction
      await deposit(validation.atomicAmount);
      
      // Clear the input field upon successful submission
      setAmount('');
      
      // Notify the user of success
      alert('Deposit successful!');
    } catch (err) {
      // Log error details and notify user of failure
      console.error('Deposit submission error:', err);
      alert('Deposit failed. See console for details.');
    }
  };

  return (
    <div className="card h-full">
      {/* Header section with icon and title */}
      <div className="flex items-center space-x-2 mb-6 text-slate-800">
        <ArrowUpCircle className="text-protox-primary" size={24} />
        <h3 className="text-lg font-bold">Deposit Tokens</h3>
      </div>

      {/* Main deposit form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label 
            htmlFor="deposit-amount" 
            className="block text-sm font-medium text-slate-600"
          >
            Amount (XLM)
          </label>
          <div className="relative group">
            <input
              id="deposit-amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.0000001"
              min="0"
              aria-describedby={`${amountHelperId}${showError ? ` ${amountErrorId}` : ''}`}
              aria-invalid={showError}
              className={`input pr-16 focus:ring-protox-primary/20 transition-all ${
                showError ? 'border-red-300 bg-red-50/50 focus:border-red-400 focus:ring-red-100' : ''
              }`}
              required
            />
            {/* Currency suffix badge */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 group-focus-within:text-protox-primary transition-colors">
              XLM
            </div>
          </div>
          <p id={amountHelperId} className="text-xs text-slate-400">
            Use up to 7 decimal places, e.g. 25.5 XLM.
          </p>
          {showError && (
            <p id={amountErrorId} className="text-xs font-medium text-red-600" role="alert">
              {validation.error}
            </p>
          )}
        </div>

        {/* Action button with loading state */}
        <button
          type="submit"
          disabled={submitDisabled}
          className="btn-primary w-full flex justify-center items-center space-x-2 py-3 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span>Processing...</span>
            </>
          ) : (
            <span>Deposit into Vault</span>
          )}
        </button>
      </form>
      
      {/* Footer information note */}
      <p className="mt-4 text-xs text-slate-400 text-center leading-relaxed">
        Deposited funds will start earning rewards immediately. <br />
        Standard Stellar network fees apply.
      </p>
    </div>
  );
};
