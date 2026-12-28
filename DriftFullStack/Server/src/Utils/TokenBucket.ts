export class TokenBucket {
  private tokens: number;
  private lastRefill: number;
  private readonly clock: () => number;
  constructor(private capacity: number, private refillRate: number, private now: () => number = Date.now) {
    this.tokens = capacity;
    this.clock = now;
    this.lastRefill = this.clock();
  }
  tryConsume(amount = 1) {
    this.refill();
    if (this.tokens < amount) return false;
    this.tokens -= amount;
    return true;
  }
  private refill() {
    const current = this.clock();
    const elapsed = Math.max(0, current - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillRate);
    this.lastRefill = current;
  }
}
