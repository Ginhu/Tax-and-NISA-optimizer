export function fmtYen(n) {
  return '¥' + Math.round(n).toLocaleString('ja-JP');
}

export function fmtYenSigned(n) {
  const abs = '¥' + Math.abs(Math.round(n)).toLocaleString('ja-JP');
  return n >= 0 ? '+' + abs : '−' + abs;
}
