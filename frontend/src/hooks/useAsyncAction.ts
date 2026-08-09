import { useState, useCallback } from 'react';

export function useAsyncAction<T extends (...args: any[]) => Promise<any>>(action: T) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (...args: Parameters<T>): Promise<ReturnType<T> | undefined> => {
    setError(null);
    setLoading(true);
    try {
      const result = await action(...args);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [action]);

  return { loading, error, run, setError };
}
