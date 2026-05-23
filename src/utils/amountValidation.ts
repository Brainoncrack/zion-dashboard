export const XLM_DECIMAL_PLACES = 7;
export const ATOMIC_UNITS_PER_XLM = BigInt(10_000_000);

interface AmountValidationOptions {
  maxAtomicAmount?: bigint;
}

interface AmountValidationResult {
  atomicAmount: bigint;
  error: string | null;
  isValid: boolean;
}

export function formatAtomicXlm(amount: bigint) {
  const whole = amount / ATOMIC_UNITS_PER_XLM;
  const fraction = amount % ATOMIC_UNITS_PER_XLM;

  if (fraction === BigInt(0)) {
    return whole.toString();
  }

  return `${whole}.${fraction.toString().padStart(XLM_DECIMAL_PLACES, '0').replace(/0+$/, '')}`;
}

export function validateXlmAmount(
  rawAmount: string,
  options: AmountValidationOptions = {},
): AmountValidationResult {
  const value = rawAmount.trim();

  if (!value) {
    return {
      atomicAmount: BigInt(0),
      error: 'Enter an amount.',
      isValid: false,
    };
  }

  if (!/^\d+(\.\d+)?$/.test(value)) {
    return {
      atomicAmount: BigInt(0),
      error: 'Use a valid XLM amount.',
      isValid: false,
    };
  }

  const [whole, fraction = ''] = value.split('.');

  if (fraction.length > XLM_DECIMAL_PLACES) {
    return {
      atomicAmount: BigInt(0),
      error: 'Use at most 7 decimal places.',
      isValid: false,
    };
  }

  const atomicAmount =
    BigInt(whole) * ATOMIC_UNITS_PER_XLM +
    BigInt(fraction.padEnd(XLM_DECIMAL_PLACES, '0'));

  if (atomicAmount <= BigInt(0)) {
    return {
      atomicAmount,
      error: 'Amount must be greater than 0 XLM.',
      isValid: false,
    };
  }

  if (options.maxAtomicAmount !== undefined && atomicAmount > options.maxAtomicAmount) {
    return {
      atomicAmount,
      error: 'Amount exceeds available balance.',
      isValid: false,
    };
  }

  return {
    atomicAmount,
    error: null,
    isValid: true,
  };
}
