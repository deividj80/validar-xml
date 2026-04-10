/**
 * Componente para visualizar erros de validação
 */

import React from 'react';
import { ValidationError, ValidationResult } from '../../types/validation.types';
import './ErrorViewer.css';

interface ErrorViewerProps {
  validationResult?: ValidationResult;
  isLoading?: boolean;
}

export const ErrorViewer: React.FC<ErrorViewerProps> = ({
  validationResult,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="error-viewer loading">
        <p>Validando...</p>
      </div>
    );
  }

  if (!validationResult) {
    return (
      <div className="error-viewer empty">
        <p>Nenhuma validação realizada</p>
      </div>
    );
  }

  const { isValid, errors, warnings, summary } = validationResult;

  return (
    <div className={`error-viewer ${isValid ? 'valid' : 'invalid'}`}>
      <div className="error-summary">
        {isValid ? (
          <div className="success-message">
            <span className="icon">✓</span>
            <span>XML validado com sucesso!</span>
          </div>
        ) : (
          <div className="error-message">
            <span className="icon">✕</span>
            <span>
              {summary.totalErrors} erro(s) encontrado(s)
              {summary.totalWarnings > 0 && `, ${summary.totalWarnings} aviso(s)`}
            </span>
          </div>
        )}
      </div>

      {(errors.length > 0 || warnings.length > 0) && (
        <div className="error-list">
          {errors.length > 0 && (
            <div className="error-section">
              <h4 className="section-title errors-title">Erros ({errors.length})</h4>
              <div className="errors">
                {errors.map((error) => (
                  <ErrorItem key={error.id} error={error} type="error" />
                ))}
              </div>
            </div>
          )}

          {warnings.length > 0 && (
            <div className="error-section">
              <h4 className="section-title warnings-title">Avisos ({warnings.length})</h4>
              <div className="warnings">
                {warnings.map((warning) => (
                  <ErrorItem key={warning.id} error={warning} type="warning" />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface ErrorItemProps {
  error: ValidationError;
  type: 'error' | 'warning';
}

const ErrorItem: React.FC<ErrorItemProps> = ({ error, type }) => (
  <div className={`error-item ${type}`}>
    <div className="error-header">
      <span className={`error-severity ${error.severity}`}>{error.severity.toUpperCase()}</span>
      <span className="error-location">
        Linha {error.line}:{error.column}
      </span>
    </div>
    <div className="error-message">{error.message}</div>
    {error.element && <div className="error-element">Elemento: {error.element}</div>}
    {error.suggestion && (
      <div className="error-suggestion">
        <strong>Sugestão:</strong> {error.suggestion}
      </div>
    )}
  </div>
);

export default ErrorViewer;

