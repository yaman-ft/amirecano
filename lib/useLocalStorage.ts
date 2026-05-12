import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, parser: () => T): T {
  const [state, setState] = useState<T>(() => {
    // Initial state function runs only once on client side
    if (typeof window === "undefined") {
      return parser();
    }
    return parser();
  });

  useEffect(() => {
    // This effect runs after initial render
    setState(parser());
  }, []);

  return state;
}
