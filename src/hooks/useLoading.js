import { useState, useCallback } from 'react';

export const useLoading = () => {
  const [loading, setLoading] = useState(false);

  const withLoading = useCallback(async (asyncFunction) => {
    setLoading(true);
    try {
      const result = await asyncFunction();
      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  const setLoadingState = useCallback((state) => {
    setLoading(state);
  }, []);

  return {
    loading,
    withLoading,
    setLoading: setLoadingState
  };
};