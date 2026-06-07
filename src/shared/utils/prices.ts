export function buildFluctuation(values: number[]) {
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    variation: Math.max(...values) - Math.min(...values),
    average: values.reduce((acc, value) => acc + value, 0) / values.length,
  };
}

export function aggregatePrices(prices: number[]) {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const average = prices.reduce((acc, value) => acc + value, 0) / prices.length;

  return {
    min,
    max,
    average,
    fluctuation: max - min,
  };
}
