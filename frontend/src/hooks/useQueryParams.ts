import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useQueryParams<T extends Record<string, string>>() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = Object.fromEntries(searchParams.entries()) as Partial<T>;

  const setParams = useCallback(
    (updates: Partial<T>) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([k, v]) => {
          if (v === undefined || v === '' || v === null) next.delete(k);
          else next.set(k, String(v));
        });
        return next;
      });
    },
    [setSearchParams]
  );

  const clearParams = useCallback(() => setSearchParams({}), [setSearchParams]);

  return { params, setParams, clearParams };
}
