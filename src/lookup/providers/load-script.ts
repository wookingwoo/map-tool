const TIMEOUT_MS = 10_000;

/** Loads a provider's script once. A failed load is forgotten, so the next call tries again. */
export function loadScriptOnce<T>(start: (done: (value: T) => void) => string): () => Promise<T> {
  let pending: Promise<T> | null = null;

  return () => {
    pending ??= new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Script timed out')), TIMEOUT_MS);
      const script = document.createElement('script');
      script.async = true;
      script.onerror = () => {
        clearTimeout(timer);
        script.remove();
        reject(new Error('Script failed to load'));
      };
      script.src = start((value) => {
        clearTimeout(timer);
        resolve(value);
      });
      document.head.append(script);
    }).catch((error: unknown) => {
      pending = null;
      throw error;
    });
    return pending;
  };
}
