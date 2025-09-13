export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function countdown(
  duration: number,
  onTick: (remaining: number) => void
): Promise<void> {
  for (let i = duration; i > 0; i--) {
    onTick(i);
    await sleep(1000);
  }
}
