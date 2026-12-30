import { createHash } from 'node:crypto';
import { countHit, removeHit, resetHits } from '../repositories/rateLimit.repository.js';

// Keeps the counts of express-rate-limit in the database. The usual store counts in memory, which
// a host with several short-lived copies of the app would keep starting from zero.
export class SharedRateLimitStore {
  localKeys = false;

  constructor(name) {
    this.prefix = `${name}:`;
  }

  init({ windowMs }) {
    this.windowMs = windowMs;
  }

  getId(key) {
    return this.prefix + createHash('sha256').update(String(key)).digest('hex');
  }

  async increment(key) {
    const { hits, expiresAt } = await countHit(this.getId(key), this.windowMs);
    return { totalHits: hits, resetTime: expiresAt };
  }

  async decrement(key) {
    await removeHit(this.getId(key));
  }

  async resetKey(key) {
    await resetHits(this.getId(key));
  }
}
