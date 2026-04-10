/**
 * Hook para parsear XSD
 */

import { useState, useCallback } from 'react';
import { XSDService } from '../services/xsdService';
import { XSDSchema } from '../types/validation.types';

export const useXSDParser = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [schema, setSchema] = useState<XSDSchema | null>(null);

  const parseXSD = useCallback(async (xsdContent: string): Promise<XSDSchema | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const parsedSchema = await XSDService.parseXSD(xsdContent);
      setSchema(parsedSchema);
      return parsedSchema;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao fazer parse do XSD';
      setError(errorMessage);
      setSchema(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetParser = useCallback(() => {
    setSchema(null);
    setError(null);
  }, []);

  return {
    schema,
    isLoading,
    error,
    parseXSD,
    resetParser,
  };
};

