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

/**
 * Converts OKLAB color parameters to standard CSS sRGB format.
 */
export function oklabToRgb(lStr: string, aStr: string, bStr: string, alphaStr?: string): string {
  // Parse L
  let L = 0;
  if (lStr.endsWith('%')) {
    L = parseFloat(lStr) / 100;
  } else {
    L = parseFloat(lStr);
  }
  
  // Parse a
  let a = parseFloat(aStr);
  if (isNaN(a)) a = 0;
  
  // Parse b
  let b = parseFloat(bStr);
  if (isNaN(b)) b = 0;
  
  // Parse Alpha
  let A = 1;
  if (alphaStr) {
    if (alphaStr.endsWith('%')) {
      A = parseFloat(alphaStr) / 100;
    } else {
      A = parseFloat(alphaStr);
    }
  }

  const l_lms = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_lms = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_lms = L - 0.0894841775 * a - 1.2914855480 * b;

  const l_cube = l_lms * l_lms * l_lms;
  const m_cube = m_lms * m_lms * m_lms;
  const s_cube = s_lms * s_lms * s_lms;

  const rLinear = +4.0767416621 * l_cube - 3.3077115913 * m_cube + 0.2309699292 * s_cube;
  const gLinear = -1.2684380046 * l_cube + 2.6097574011 * m_cube - 0.3413193965 * s_cube;
  const bLinear = -0.0041960863 * l_cube - 0.7034186147 * m_cube + 1.7076147010 * s_cube;

  const gammaCorrect = (val: number) => {
    if (val <= 0.0031308) {
      return 12.92 * val;
    }
    return 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
  };

  const final_r = Math.min(255, Math.max(0, Math.round(gammaCorrect(rLinear) * 255)));
  const final_g = Math.min(255, Math.max(0, Math.round(gammaCorrect(gLinear) * 255)));
  const final_b = Math.min(255, Math.max(0, Math.round(gammaCorrect(bLinear) * 255)));

  if (alphaStr !== undefined) {
    return `rgba(${final_r}, ${final_g}, ${final_b}, ${A})`;
  }
  return `rgb(${final_r}, ${final_g}, ${final_b})`;
}

/**
 * Converts OKLCH color parameters to standard CSS sRGB format.
 * This is vital to fix rendering issues with html2canvas (e.g. text color changing)
 * because html2canvas does not support oklch colors natively.
 */
export function oklchToRgb(lStr: string, cStr: string, hStr: string, aStr?: string): string {
  // Parse L (Lightness, e.g. "0.21" or "21%")
  let L = 0;
  if (lStr.endsWith('%')) {
    L = parseFloat(lStr) / 100;
  } else {
    L = parseFloat(lStr);
  }
  
  // Parse C (Chroma, e.g. "0.006")
  let C = parseFloat(cStr);
  if (isNaN(C)) C = 0;
  
  // Parse H (Hue, e.g. "285.88")
  let H = parseFloat(hStr);
  if (isNaN(H)) H = 0;
  
  // Parse Alpha (opacity)
  let A = 1;
  if (aStr) {
    if (aStr.endsWith('%')) {
      A = parseFloat(aStr) / 100;
    } else {
      A = parseFloat(aStr);
    }
  }

  // Convert OKLCH -> Oklab -> LMS -> linear sRGB -> sRGB
  const rad = (H * Math.PI) / 180;
  const okl_a = C * Math.cos(rad);
  const okl_b = C * Math.sin(rad);

  const l_lms = L + 0.3963377774 * okl_a + 0.2158037573 * okl_b;
  const m_lms = L - 0.1055613458 * okl_a - 0.0638541728 * okl_b;
  const s_lms = L - 0.0894841775 * okl_a - 1.2914855480 * okl_b;

  const l_cube = l_lms * l_lms * l_lms;
  const m_cube = m_lms * m_lms * m_lms;
  const s_cube = s_lms * s_lms * s_lms;

  const rLinear = +4.0767416621 * l_cube - 3.3077115913 * m_cube + 0.2309699292 * s_cube;
  const gLinear = -1.2684380046 * l_cube + 2.6097574011 * m_cube - 0.3413193965 * s_cube;
  const bLinear = -0.0041960863 * l_cube - 0.7034186147 * m_cube + 1.7076147010 * s_cube;

  const gammaCorrect = (val: number) => {
    if (val <= 0.0031308) {
      return 12.92 * val;
    }
    return 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
  };

  const final_r = Math.min(255, Math.max(0, Math.round(gammaCorrect(rLinear) * 255)));
  const final_g = Math.min(255, Math.max(0, Math.round(gammaCorrect(gLinear) * 255)));
  const final_b = Math.min(255, Math.max(0, Math.round(gammaCorrect(bLinear) * 255)));

  if (aStr !== undefined) {
    return `rgba(${final_r}, ${final_g}, ${final_b}, ${A})`;
  }
  return `rgb(${final_r}, ${final_g}, ${final_b})`;
}

/**
 * Replaces all oklch() and oklab() color function occurrences in a CSS string with their sRGB equivalents.
 */
export function replaceOklchInString(cssText: string): string {
  // Matches oklch(L C H) or oklch(L C H / A)
  // Supports space, slash or comma separation
  const oklchRegex = /oklch\(\s*([^\s,)]+)[,\s]+([^\s,)]+)[,\s]+([^\s,)]+)(?:[,\s/]+([^\s,)]+))?\s*\)/gi;
  let result = cssText.replace(oklchRegex, (match, l, c, h, a) => {
    try {
      return oklchToRgb(l, c, h, a);
    } catch (e) {
      console.error('Error in oklch conversion, falling back to hex:', e);
      return '#6b7280'; // fallback gray
    }
  });

  // Matches oklab(L a b) or oklab(L a b / alpha)
  const oklabRegex = /oklab\(\s*([^\s,)]+)[,\s]+([^\s,)]+)[,\s]+([^\s,)]+)(?:[,\s/]+([^\s,)]+))?\s*\)/gi;
  result = result.replace(oklabRegex, (match, l, aVal, bVal, alpha) => {
    try {
      return oklabToRgb(l, aVal, bVal, alpha);
    } catch (e) {
      console.error('Error in oklab conversion, falling back to hex:', e);
      return '#6b7280'; // fallback gray
    }
  });

  return result;
}

