/**
 * Componente para visualizar e customizar templates gerados
 */

import React, { useState } from 'react';
import { XMLEditor } from '../XMLEditor/XMLEditor';
import './TemplateGenerator.css';

interface TemplateGeneratorProps {
  template?: string;
  schemaStructure?: string;
  onUseTemplate: (template: string) => void;
  isGenerating?: boolean;
  error?: string | null;
}

type ViewMode = 'template' | 'structure';

export const TemplateGenerator: React.FC<TemplateGeneratorProps> = ({
  template,
  schemaStructure,
  onUseTemplate,
  isGenerating = false,
  error = null,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('template');

  const handleDownload = () => {
    if (!template) return;

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(template));
    element.setAttribute('download', 'template.xml');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCopy = () => {
    if (!template) return;

    navigator.clipboard.writeText(template).then(() => {
      alert('Template copiado para a área de transferência!');
    });
  };

  if (!template && !schemaStructure) {
    return (
      <div className="template-generator empty">
        <p>Nenhum template gerado ainda</p>
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="template-generator loading">
        <p>Gerando template...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="template-generator error">
        <p className="error-message">Erro ao gerar template: {error}</p>
      </div>
    );
  }

  return (
    <div className="template-generator">
      <div className="template-header">
        <div className="tabs">
          <button
            className={`tab ${viewMode === 'template' ? 'active' : ''}`}
            onClick={() => setViewMode('template')}
          >
            Template XML
          </button>
          {schemaStructure && (
            <button
              className={`tab ${viewMode === 'structure' ? 'active' : ''}`}
              onClick={() => setViewMode('structure')}
            >
              Estrutura do Schema
            </button>
          )}
        </div>
        <div className="actions">
          <button className="btn btn-copy" onClick={handleCopy} title="Copiar template">
            📋 Copiar
          </button>
          <button className="btn btn-download" onClick={handleDownload} title="Baixar como arquivo">
            ⬇️ Baixar
          </button>
          <button
            className="btn btn-use"
            onClick={() => template && onUseTemplate(template)}
            title="Usar este template como base"
          >
            ✓ Usar
          </button>
        </div>
      </div>

      <div className="template-content">
        {viewMode === 'template' && template && (
          <XMLEditor
            value={template}
            onChange={() => {}}
            language="xml"
            readOnly={true}
            height="100%"
          />
        )}

        {viewMode === 'structure' && schemaStructure && (
          <div className="structure-view">
            <pre>{schemaStructure}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplateGenerator;

