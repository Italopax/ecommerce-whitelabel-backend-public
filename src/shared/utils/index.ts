export const validateEmail = (email: string | undefined): boolean => {
  if (!email) return false;

  const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

export const validateDocument = (document: string | undefined): boolean => {
  if (!document) return false;

  const digits = document.replace(/\D/g, '');
  if (digits.length !== 11) return false;

  // Reject sequences with all equal digits (e.g., 00000000000)
  if (/^(\d)\1{10}$/.test(digits)) return false;

  const toInt = (ch: string) => parseInt(ch, 10);

  const calcCheckDigit = (arr: string[], factorStart: number) => {
    let total = 0;
    for (let i = 0; i < factorStart - 1; i++) {
      total += toInt(arr[i]) * (factorStart - i);
    }
    const rest = total % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  const nums = digits.split('');
  const firstCheck = calcCheckDigit(nums, 10);
  if (firstCheck !== toInt(nums[9])) return false;

  const secondCheck = calcCheckDigit(nums, 11);
  if (secondCheck !== toInt(nums[10])) return false;

  return true;
};

export const validatePhone = (phone: string | undefined): boolean => {
  if (!phone) return false;

  const digits = phone.replace(/\D/g, '');

  // Optional country code +55
  let d = digits;
  if (d.startsWith('55')) d = d.slice(2);

  // After removing country code, should be 10 (landline) or 11 (mobile)
  if (d.length !== 10 && d.length !== 11) return false;

  // Area code (DDD) must be 2 digits and not start with 0
  const ddd = d.slice(0, 2);
  if (/^0/.test(ddd)) return false;

  const number = d.slice(2);

  // If 11 digits, it's a mobile and should start with 9
  if (d.length === 11) {
    if (!/^9\d{8}$/.test(number)) return false;
  } else {
    // 10 digits (landline) should not start with 0 or 1
    if (!/^[2-9]\d{7}$/.test(number)) return false;
  }

  return true;
};
