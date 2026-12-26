function integer(value, max = 10_000_000) {
  if (!Number.isSafeInteger(value) || value < 0 || value > max) throw new RangeError();
  return value;
}

// Money is stored as integer kopecks until the final output.
function kopecks(value) {
  if (typeof value !== 'number' || !/^\d+(?:\.\d{1,2})?$/.test(String(value)) || value > 10_000_000) {
    throw new RangeError();
  }
  return Math.round(value * 100);
}

function quote(amount, {rubPerUnit, feeBps, fixedRub}) {
  if (typeof rubPerUnit !== 'number' || rubPerUnit <= 0 || rubPerUnit > 100000 ||
      !/^\d+(?:\.\d{1,4})?$/.test(String(rubPerUnit))) throw new RangeError();
  const price = BigInt(Math.round(rubPerUnit * 10000));
  const gross = BigInt(amount) * price * BigInt(10000 + integer(feeBps,10000));
  // One rounding at the end: 10^-8 RUB to 10^-2 RUB, half up.
  return Number((gross + 500000n) / 1000000n) + kopecks(fixedRub);
}

export function calculate({amounts,offers}) {
  if (!Array.isArray(offers) || offers.length !== 2 ||
      !Array.isArray(amounts) || !amounts.length || amounts.length > 200) throw new RangeError();
  return amounts.map(amount => {
    if (!integer(amount)) throw new RangeError();
    const [a,b] = offers.map(offer => quote(amount,offer));
    const show = k => ({totalRub:k/100, effectiveRubPerUnit:Number((k/100/amount).toFixed(4))});
    return {amount, A:show(a), B:show(b), differenceRub:(a-b)/100};
  });
}

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const file = process.argv[2] || new URL('./example.json', import.meta.url);
    const input = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    const output = calculate(input);
    console.log(typeof output === 'string' ? output : JSON.stringify(output, null, 2));
  } catch {
    console.error('Проверьте путь к JSON и формат полей по example.json.');
    process.exitCode = 1;
  }
}
