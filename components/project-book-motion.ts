import { STRIPE_ARRIVAL, STRIPE_STAGGER, stripeTravel } from "./portfolio-navigation.ts";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

function ease(value: number) {
  const t = clamp(value);
  return t * t * t * (t * (6 * t - 15) + 10);
}

function settle(progress: number) {
  const tail = clamp((progress - 0.82) / 0.18);
  return Math.sin(tail * Math.PI * 2) * tail * (1 - tail) ** 2 * 0.22;
}

// A step starts from the preceding visual order, but selection always
// advances through the original project indices.
export function projectBookOrders(count: number) {
  const order = Array.from({ length: count }, (_, index) => index);
  return order.map(selected => [selected, ...order.slice(0, selected).reverse(), ...order.slice(selected + 1)]);
}

export function projectBookFrame(progress: number, orders: readonly number[][]) {
  const count = orders.length;
  const position = clamp(progress) * count;
  const step = Math.min(count - 1, Math.floor(position));
  const phase = position - step;
  const previous = orders[Math.max(0, step - 1)];
  const next = orders[step];
  const advance = clamp(phase / 0.8);
  const shift = ease(advance);

  return next.map((_, index) => {
    const from = previous.indexOf(index);
    const to = next.indexOf(index);
    let slot = to;
    let flight = 0;
    let flex = 0;
    if (step === 0) {
      const arrival = clamp((phase - (count - 1 - from) * STRIPE_STAGGER) / STRIPE_ARRIVAL);
      flight = stripeTravel(1 - arrival);
      flex = Math.sin(Math.PI * arrival) * 0.92 + settle(arrival);
    } else {
      slot = mix(from, to, shift);
      flex = (Math.sin(Math.PI * advance) + settle(advance)) * Math.sign(from - to) * 0.38;
    }
    return { index, slot, flight, flex, front: (1 - clamp(slot)) * (1 - flight) };
  });
}

