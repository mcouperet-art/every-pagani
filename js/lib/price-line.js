const LEFT = 8;
const WIDTH = 284;
const BOTTOM = 52;
const HEIGHT = 44;

/** Draws prices as steps, because a price holds until the seller changes it. Needs two or more. */
export const priceLine = (prices) => {
  const lowest = Math.min(...prices);
  const range = Math.max(...prices) - lowest;
  const points = prices.map((price, index) => ({
    x: LEFT + (index / (prices.length - 1)) * WIDTH,
    y: range ? BOTTOM - ((price - lowest) / range) * HEIGHT : 30,
  }));
  const [first, ...rest] = points;
  const path = `M${first.x} ${first.y}${rest.map(({ x, y }) => `H${x}V${y}`).join('')}`;
  return { path, end: points.at(-1) };
};
