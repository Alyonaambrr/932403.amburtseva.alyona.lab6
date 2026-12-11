const units = new Set(['C', 'F', 'K']);
const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const kelvinOffset = 273.15;
const fahrenheitOffset = 32;
const fahrenheitRatio = 1.8;

function convertTemperature(value, from, to) {
  if (from === to) return value;

  let celsius = value;
  if (from === 'F') celsius = (value - fahrenheitOffset) / fahrenheitRatio;
  if (from === 'K') celsius = value - kelvinOffset;

  if (to === 'F') return celsius * fahrenheitRatio + fahrenheitOffset;
  if (to === 'K') return celsius + kelvinOffset;
  return celsius;
}

function apiResult(params) {
  const from = params.get('from');
  const to = params.get('to');
  const rawValue = params.get('value')?.trim() ?? '';
  const value = Number(rawValue);

  if (!units.has(from) || !units.has(to)) {
    return [400, { error: 'Units must be C, F or K' }];
  }
  if (!numberPattern.test(rawValue) || !Number.isFinite(value)) {
    return [400, { error: 'Value must be a finite number' }];
  }

  const result = convertTemperature(value, from, to);
  if (!Number.isFinite(result)) {
    return [400, { error: 'Result is outside the supported numeric range' }];
  }
  return [200, { value, from, to, result }];
}

if (typeof module !== 'undefined') {
  module.exports = { apiResult };
}
