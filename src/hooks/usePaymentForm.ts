import { useState, useCallback, useMemo } from 'react';
import { Currency } from '@root/types';
import { PaymentFormValues, PaymentFormErrors, TouchedFields } from '@root/interfaces';
import {
  validateCardholderName,
  validateCardNumber,
  validateExpiryDate,
  validateCvv,
  validateAmount,
} from '@root/utils/validation';
import { formatCardNumber, formatExpiryDate } from '@root/utils/cardUtils';

const initialValues: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiryDate: '',
  cvv: '',
  amount: '',
  currency: 'USD',
};

const initialErrors: PaymentFormErrors = {
  cardholderName: '',
  cardNumber: '',
  expiryDate: '',
  cvv: '',
  amount: '',
};

const initialTouched: TouchedFields = {
  cardholderName: false,
  cardNumber: false,
  expiryDate: false,
  cvv: false,
  amount: false,
};

export function usePaymentForm() {
  const [values, setValues] = useState<PaymentFormValues>(initialValues);
  const [errors, setErrors] = useState<PaymentFormErrors>(initialErrors);
  const [touched, setTouched] = useState<TouchedFields>(initialTouched);

  const validateField = useCallback(
    (field: keyof PaymentFormErrors, value: string, allValues?: PaymentFormValues) => {
      const currentValues = allValues || values;

      switch (field) {
        case 'cardholderName':
          return validateCardholderName(value);
        case 'cardNumber':
          return validateCardNumber(value);
        case 'expiryDate':
          return validateExpiryDate(value);
        case 'cvv':
          return validateCvv(value, currentValues.cardNumber);
        case 'amount':
          return validateAmount(value);
      }
    },
    [values]
  );

  const handleChange = useCallback(
    (field: keyof PaymentFormValues, rawValue: string) => {
      let value = rawValue;

      if (field === 'cardNumber') {
        value = formatCardNumber(rawValue);
      } else if (field === 'expiryDate') {
        value = formatExpiryDate(rawValue);
      } else if (field === 'cvv') {
        value = rawValue.replace(/\D/g, '').slice(0, 4);
      } else if (field === 'amount') {
        value = rawValue.replace(/[^0-9.]/g, '');
      }

      setValues((prev) => {
        const newValues = { ...prev, [field]: value };
        
        // Re-validate if touched
        if (field in errors && touched[field as keyof TouchedFields]) {
          const error = validateField(field as keyof PaymentFormErrors, value, newValues);
          setErrors((prevErrors) => ({ ...prevErrors, [field]: error }));
        }
        
        return newValues;
      });
    },
    [errors, touched, validateField]
  );

  const handleBlur = useCallback(
    (field: keyof PaymentFormErrors) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const error = validateField(field, values[field]);
      setErrors((prev) => ({ ...prev, [field]: error }));
    },
    [values, validateField]
  );

  const handleCurrencyChange = useCallback((currency: Currency) => {
    setValues((prev) => ({ ...prev, currency }));
  }, []);

  const isValid = useMemo(() => {
    const cardholderError = validateCardholderName(values.cardholderName);
    const cardError = validateCardNumber(values.cardNumber);
    const expiryError = validateExpiryDate(values.expiryDate);
    const cvvError = validateCvv(values.cvv, values.cardNumber);
    const amountError = validateAmount(values.amount);

    return !cardholderError && !cardError && !expiryError && !cvvError && !amountError;
  }, [values]);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors(initialErrors);
    setTouched(initialTouched);
  }, []);

  return {
    values,
    errors,
    touched,
    isValid,
    handleChange,
    handleBlur,
    handleCurrencyChange,
    resetForm,
  };
}
