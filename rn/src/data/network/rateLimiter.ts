export interface TokenBucketOptions {
  readonly capacity: number;
  readonly refillPeriodMs: number;
  readonly now?: () => number;
  readonly sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
}

export interface RateLimiter {
  acquire(signal?: AbortSignal): Promise<void>;
}

function defaultSleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('Aborted'));
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('Aborted'));
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Fixed-interval token bucket matching RateLimitInterceptor.kt.
 */
export function createTokenBucketRateLimiter(
  options: TokenBucketOptions,
): RateLimiter {
  const { capacity, refillPeriodMs } = options;
  const now = options.now ?? Date.now;
  const sleep = options.sleep ?? defaultSleep;

  let tokens = capacity;
  let lastRefillAt = now();

  const refill = () => {
    const current = now();
    const elapsed = current - lastRefillAt;
    if (elapsed >= refillPeriodMs) {
      const periods = Math.floor(elapsed / refillPeriodMs);
      tokens = capacity;
      lastRefillAt += periods * refillPeriodMs;
    }
  };

  return {
    async acquire(signal) {
      while (true) {
        if (signal?.aborted) {
          throw new Error('Aborted');
        }

        refill();
        if (tokens > 0) {
          tokens -= 1;
          return;
        }

        const waitMs = Math.max(1, refillPeriodMs - (now() - lastRefillAt));
        await sleep(waitMs, signal);
      }
    },
  };
}
