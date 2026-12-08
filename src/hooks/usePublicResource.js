import { useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function usePublicResource(fetcher, fallbackValue, transformResponse) {
  const [data, setData] = useState(fallbackValue);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetcher();
        if (!cancelled && response?.success) {
          const next = transformResponse ? transformResponse(response) : response;
          if (next !== undefined && next !== null) {
            setData(next);
            window.setTimeout(() => {
              ScrollTrigger.refresh();
            }, 60);
          }
        }
      } catch {
        // Keep verified static fallback silently when backend is offline or unseeded
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [fetcher, transformResponse]);

  return data;
}
