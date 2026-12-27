export function formatMoney(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)} billion`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)} million`;
  return `$${formatWhole(value)}`;
}

/** Short enough for a chart axis, for example "$25k". */
export function formatAxisMoney(value: number): string {
  if (value >= 1e9) return `$${value / 1e9}B`;
  if (value >= 1e6) return `$${value / 1e6}M`;
  if (value >= 1e3) return `$${value / 1e3}k`;
  return `$${value}`;
}

export function formatWhole(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** Takes a share such as 0.83 and returns "−83%". */
export function formatDrop(share: number): string {
  return `−${Math.round(share * 100)}%`;
}
