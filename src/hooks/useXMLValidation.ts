/**
 * Hook para validação de XML
 */

import { useState, useCallback } from 'react';
import { XMLService } from '../services/xmlService';
import { XSDService } from '../services/xsdService';
import { ValidationResult } from '../types/validation.types';

export const useXMLValidation = () => {
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateXML = useCallback(async (xmlContent: string): Promise<ValidationResult> => {
    setIsValidating(true);
    setError(null);

    try {
      const result = XMLService.isValidXML(xmlContent);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      return {
        isValid: false,
        errors: [
          {
            id: 'validation-error',
            line: 1,
            column: 1,
            message: errorMessage,
            severity: 'error',
          },
        ],
        warnings: [],
        summary: {
          totalErrors: 1,
          totalWarnings: 0,
          parsedSuccessfully: false,
        },
      };
    } finally {
      setIsValidating(false);
    }
  }, []);

  const validateXMLAgainstXSD = useCallback(
    async (xmlContent: string, xsdContent: string): Promise<ValidationResult> => {
      setIsValidating(true);
      setError(null);

      try {
        // Primeiro validar se o XML é bem-formado
        const xmlValidation = XMLService.isValidXML(xmlContent);
        if (!xmlValidation.isValid) {
          return xmlValidation;
        }

        // Depois fazer parse do XSD
        const xsdSchema = await XSDService.parseXSD(xsdContent);

        // Validar XML contra XSD
        const schemaValidation = XSDService.validateXMLAgainstXSD(xmlContent, xsdSchema);

        return {
          isValid: schemaValidation.valid,
          errors: schemaValidation.errors.map((err: any, index: number) => ({
            id: `schema-error-${index}`,
            line: 1,
            column: 1,
            message: err.message,
            severity: err.severity || 'error',
          })),
          warnings: [],
          summary: {
            totalErrors: schemaValidation.errors.length,
            totalWarnings: 0,
            parsedSuccessfully: schemaValidation.valid,
          },
        };
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro na validação contra XSD';
        setError(errorMessage);
        return {
          isValid: false,
          errors: [
            {
              id: 'schema-validation-error',
              line: 1,
              column: 1,
              message: errorMessage,
              severity: 'error',
            },
          ],
          warnings: [],
          summary: {
            totalErrors: 1,
            totalWarnings: 0,
            parsedSuccessfully: false,
          },
        };
      } finally {
        setIsValidating(false);
      }
    },
    []
  );

  return {
    validateXML,
    validateXMLAgainstXSD,
    isValidating,
    error,
  };
};

