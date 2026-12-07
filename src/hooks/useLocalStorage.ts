import { useCallback, useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const readValue = useCallback((): T => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        setStoredValue((prev) => {
          const nextValue = value instanceof Function ? value(prev) : value;
          const serialized = JSON.stringify(nextValue);
          window.localStorage.setItem(key, serialized);
          window.dispatchEvent(new CustomEvent('local-storage-sync', { detail: { key, newValue: serialized } }));
          return nextValue;
        });
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key]
  );

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key && event.newValue) {
        try {
          setStoredValue(JSON.parse(event.newValue) as T);
        } catch {
          // ignore malformed storage value
        }
      }
    };

    const handleCustomSync = (event: Event) => {
      const customEvent = event as CustomEvent<{ key: string; newValue: string }>;
      if (customEvent.detail?.key === key && customEvent.detail?.newValue) {
        try {
          setStoredValue(JSON.parse(customEvent.detail.newValue) as T);
        } catch {
          // ignore malformed storage value
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('local-storage-sync', handleCustomSync);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('local-storage-sync', handleCustomSync);
    };
  }, [key]);

  return [storedValue, setValue];
}
