/**
 * Formats a numeric string or number as Pakistani Rupee (PKR) currency format.
 * Example: 300 -> Rs. 300.00, 15000 -> Rs. 15,000.00
 */
export function formatPKRCurrency(amountStr: string | number): string {
  const numericVal = typeof amountStr === 'string' ? parseFloat(amountStr) : amountStr;
  if (isNaN(numericVal)) {
    return 'Rs. 0.00';
  }
  
  // Format with thousand separator and 2 decimal places
  const formatted = numericVal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  
  return `Rs. ${formatted}`;
}

/**
 * Masks a phone number leaving only the last 4 digits visible.
 * Example: 033273731197 -> ********1197
 */
export function maskPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, ''); // Keep only digits
  if (cleaned.length <= 4) {
    return cleaned; // Can't mask if too short
  }
  
  const lastFour = cleaned.slice(-4);
  // Create mask of exactly 7 stars matching the JazzCash reference receipt screenshot
  return '*******' + lastFour;
}

/**
 * Generates a random 12-14 digit Transaction ID (TID).
 */
export function generateRandomTID(): string {
  // Generate random digits of length 12 to 14
  const length = Math.floor(Math.random() * 3) + 12; // 12, 13, or 14
  let tid = '';
  for (let i = 0; i < length; i++) {
    // Avoid starting with 0
    if (i === 0) {
      tid += Math.floor(Math.random() * 9) + 1; // 1-9
    } else {
      tid += Math.floor(Math.random() * 10); // 0-9
    }
  }
  return tid;
}

/**
 * Formats the date into the JazzCash style: "On DD MMM YYYY at HH:MM"
 * Example: On 26 Jun 2026 at 18:57
 */
export function formatJazzCashDate(dateInput?: Date | string): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  
  const days = date.getDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthStr = months[date.getMonth()];
  const year = date.getFullYear();
  
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `On ${days} ${monthStr} ${year} at ${hours}:${minutes}`;
}
