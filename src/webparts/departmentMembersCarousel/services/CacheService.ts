interface ICacheItem<T> {
  value: T;
  expiresAt: number;
}

export class CacheService {

  private readonly cache =
    new Map<string, ICacheItem<unknown>>();

  /**
   * Store an item in memory.
   */
  public set<T>(
    key: string,
    value: T,
    ttlMilliseconds: number
  ): void {

    this.cache.set(key, {
      value,
      expiresAt:
        Date.now() + ttlMilliseconds
    });
  }

  /**
   * Retrieve an item from cache.
   */
  public get<T>(
    key: string
  ): T | undefined {

    const item = this.cache.get(key);

    if (!item) {
      return undefined;
    }

    if (Date.now() > item.expiresAt) {

      this.cache.delete(key);

      return undefined;
    }

    return item.value as T;
  }

  /**
   * Remove one cache entry.
   */
  public remove(key: string): void {

    this.cache.delete(key);
  }

  /**
   * Clear the entire cache.
   */
  public clear(): void {

    this.cache.clear();
  }
}