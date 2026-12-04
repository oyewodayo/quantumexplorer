// Global click-to-edit controller for all `.slider-val` readouts paired with `<input type="range">`.
// Clicking any numeric slider readout (e.g. "165 µs", "1.8%", "90°", "-220 MHz") opens an inline
// numeric editor, converts the typed display value back to the exact range input scale, clamps to
// [min, max], and triggers React's synthetic onChange via the native HTMLInputElement value setter.

export interface ParsedDisplayNum {
  num: number;
  decimals: number;
  isDeg: boolean;
}

/** Extracts the leading numeric value, decimal precision, and degree-unit flag from a `.slider-val` string. */
export function parseDisplayedNumber(text: string): ParsedDisplayNum | null {
  const normalized = text.replace(/−/g, '-').trim();
  const match = normalized.match(/([+-]?\d+(?:\.\d+)?)/);
  if (!match) return null;
  const rawStr = match[1];
  const num = Number(rawStr);
  if (!Number.isFinite(num)) return null;
  const dotIdx = rawStr.indexOf('.');
  const decimals = dotIdx >= 0 ? rawStr.length - dotIdx - 1 : 0;
  const isDeg = normalized.includes('°');
  return { num, decimals, isDeg };
}

export interface RangeMeta {
  min: number;
  max: number;
  step: number;
  value: number;
  dataScale?: string | null;
}

const KNOWN_SCALES = [1, 10, 100, 1000, 0.1, 0.01, 0.001, 2, 0.5, (100 * Math.PI) / 180];

/**
 * Computes the exact multiplicative factor `scale` such that `rawRangeValue = displayedNumber * scale`.
 * Handles:
 *  - Explicit `data-val-scale` attributes on `<input type="range">`
 *  - Radian-encoded sliders displayed in degrees (e.g. min=0/max=314 or max=628 or -314..314)
 *  - Power-of-10 scaled integer sliders (e.g. value=18 displaying "1.8%", value=42 displaying "4.2 µm")
 *  - Direct 1:1 sliders (e.g. value=165 displaying "165 µs")
 */
export function inferSliderScale(meta: RangeMeta, displayText: string): number {
  if (meta.dataScale) {
    const parsed = Number(meta.dataScale);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }

  const parsed = parseDisplayedNumber(displayText);
  if (!parsed) return 1;

  // Radian-x100 sliders displaying degrees (°)
  if (
    parsed.isDeg &&
    ((meta.min === 0 && (meta.max === 314 || meta.max === 628)) ||
      (meta.min === -314 && meta.max === 314))
  ) {
    return (100 * Math.PI) / 180;
  }

  // When both displayed and raw values are non-zero, lock onto the exact known ratio
  if (Math.abs(parsed.num) > 1e-9 && Math.abs(meta.value) > 1e-9) {
    const ratio = meta.value / parsed.num;
    for (const candidate of KNOWN_SCALES) {
      if (Math.abs(ratio - candidate) / candidate < 0.03) return candidate;
    }
    if (ratio > 0) return ratio;
  }

  // Fallback when currently sitting at 0: infer power-of-10 scale from displayed decimals when step >= 1
  if (parsed.decimals > 0 && meta.step >= 1) {
    return Math.pow(10, parsed.decimals);
  }

  return 1;
}

/** Converts a user-typed display number into a clamped, step-snapped raw value for `<input type="range">`. */
export function computeClampedRangeValue(typedNum: number, meta: RangeMeta, scale: number): number {
  const raw = typedNum * scale;
  const clamped = Math.min(meta.max, Math.max(meta.min, raw));
  if (meta.step > 0 && Number.isFinite(meta.step)) {
    const snapped = meta.min + Math.round((clamped - meta.min) / meta.step) * meta.step;
    const finalVal = Math.min(meta.max, Math.max(meta.min, snapped));
    // Clean floating-point rounding artifacts for fractional steps (e.g. 0.01)
    return Number(finalVal.toFixed(6));
  }
  return clamped;
}

/** Commits a raw numeric value to a React-controlled `<input type="range">` so React updates state. */
function dispatchRangeValue(input: HTMLInputElement, nextRaw: number): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  if (setter) setter.call(input, String(nextRaw));
  else input.value = String(nextRaw);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Installs a single delegated click handler on `document` enabling click-to-edit on every
 * `.slider-val` readout paired with an `<input type="range">`. Returns a cleanup callback.
 */
export function initEditableSliderValues(): () => void {
  const handleClick = (e: MouseEvent) => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('.slider-val');
    if (!target || target.dataset.editing === '1') return;

    const row = target.closest('.slider-row') ?? target.parentElement;
    if (!row) return;
    const rangeInput = row.querySelector<HTMLInputElement>('input[type="range"]');
    if (!rangeInput || rangeInput.disabled) return;

    const text = target.textContent ?? '';
    const parsed = parseDisplayedNumber(text);
    const min = rangeInput.min !== '' ? Number(rangeInput.min) : 0;
    const max = rangeInput.max !== '' ? Number(rangeInput.max) : 100;
    const step = rangeInput.step && rangeInput.step !== 'any' ? Number(rangeInput.step) : 1;
    const value = Number(rangeInput.value);
    const meta: RangeMeta = {
      min,
      max,
      step: Number.isFinite(step) && step > 0 ? step : 1,
      value,
      dataScale: rangeInput.dataset.valScale ?? null,
    };

    const scale = inferSliderScale(meta, text);
    const initialDisplay = parsed ? String(parsed.num) : String(value);

    // Mount a compact inline editor right next to (temporarily replacing) the readout span
    const editor = document.createElement('input');
    editor.type = 'text';
    editor.inputMode = 'decimal';
    editor.className = 'slider-val-editor';
    editor.value = initialDisplay;
    editor.setAttribute('aria-label', 'Edit slider value');

    const prevDisplay = target.style.display;
    const rectWidth = Math.max(54, Math.ceil(target.getBoundingClientRect().width) + 8);
    editor.style.width = `${rectWidth}px`;

    target.dataset.editing = '1';
    target.style.display = 'none';
    target.insertAdjacentElement('afterend', editor);
    editor.focus();
    editor.select();

    let finished = false;
    const finish = (commit: boolean) => {
      if (finished) return;
      finished = true;
      if (commit) {
        const cleaned = editor.value.replace(/−/g, '-').trim();
        const typed = Number(cleaned);
        if (cleaned !== '' && Number.isFinite(typed)) {
          const nextRaw = computeClampedRangeValue(typed, meta, scale);
          dispatchRangeValue(rangeInput, nextRaw);
        }
      }
      editor.remove();
      target.style.display = prevDisplay;
      delete target.dataset.editing;
    };

    editor.addEventListener('keydown', (ke) => {
      if (ke.key === 'Enter') {
        ke.preventDefault();
        finish(true);
      } else if (ke.key === 'Escape') {
        ke.preventDefault();
        finish(false);
      }
    });
    editor.addEventListener('blur', () => finish(true));
  };

  document.addEventListener('click', handleClick);
  return () => document.removeEventListener('click', handleClick);
}
