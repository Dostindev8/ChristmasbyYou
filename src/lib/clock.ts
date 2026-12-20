export type Clock = {
  now(): Date;
};

export const systemClock: Clock = {
  now: () => new Date(),
};

export function freezeClock(iso: string): Clock {
  const frozen = new Date(iso);
  return { now: () => new Date(frozen.getTime()) };
}
