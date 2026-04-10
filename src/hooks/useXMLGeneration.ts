/**
 * Hook para geração de templates XML
 */

import { useState, useCallback } from 'react';
import { XMLGeneratorService } from '../services/generatorService';
import { XSDSchema, GeneratorOptions } from '../types/validation.types';

export const useXMLGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedTemplate, setGeneratedTemplate] = useState<string | null>(null);

  const generateTemplate = useCallback(
    async (schema: XSDSchema, options?: Partial<GeneratorOptions>): Promise<string | null> => {
      setIsGenerating(true);
      setError(null);

      try {
        const template = XMLGeneratorService.generateXMLTemplate(schema, options);
        setGeneratedTemplate(template);
        return template;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao gerar template';
        setError(errorMessage);
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    []
  );

  const generateMinimalTemplate = useCallback(
    async (schema: XSDSchema): Promise<string | null> => {
      setIsGenerating(true);
      setError(null);

      try {
        const template = XMLGeneratorService.generateMinimalTemplate(schema);
        setGeneratedTemplate(template);
        return template;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao gerar template minimalista';
        setError(errorMessage);
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    []
  );

  const generateDetailedTemplate = useCallback(
    async (schema: XSDSchema): Promise<string | null> => {
      setIsGenerating(true);
      setError(null);

      try {
        const template = XMLGeneratorService.generateDetailedTemplate(schema);
        setGeneratedTemplate(template);
        return template;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Erro ao gerar template detalhado';
        setError(errorMessage);
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    []
  );

  const getSchemaStructure = useCallback((schema: XSDSchema): string => {
    try {
      return XMLGeneratorService.getSchemaStructure(schema);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao obter estrutura do schema';
      setError(errorMessage);
      return '';
    }
  }, []);

  const resetGeneration = useCallback(() => {
    setGeneratedTemplate(null);
    setError(null);
  }, []);

  return {
    generatedTemplate,
    isGenerating,
    error,
    generateTemplate,
    generateMinimalTemplate,
    generateDetailedTemplate,
    getSchemaStructure,
    resetGeneration,
  };
};

