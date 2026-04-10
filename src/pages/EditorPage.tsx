/**
 * Página do editor XML completo
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { XMLEditor } from '../components/XMLEditor/XMLEditor';
import { ErrorViewer } from '../components/ErrorViewer/ErrorViewer';
import { XMLPreview } from '../components/XMLPreview/XMLPreview';
import { TemplateGenerator } from '../components/TemplateGenerator/TemplateGenerator';
import { FileUploader } from '../components/FileUploader/FileUploader';
import { useEditorStore } from '../context/editorStore';
import { useXMLValidation } from '../hooks/useXMLValidation';
import { useXSDParser } from '../hooks/useXSDParser';
import { useXMLGeneration } from '../hooks/useXMLGeneration';
import { XSDSchema } from '../types/validation.types';
import './EditorPage.css';

type TabType = 'validate' | 'generate' | 'preview';

export const EditorPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>('validate');

  // Store
  const {
    xmlContent, xsdContent,
    setXMLContent, setXSDContent,
    validationResult, setValidationResult,
    setXSDSchema,
    undo, redo, undoStack, redoStack,
  } = useEditorStore();

  // Hooks
  const { validateXML, validateXMLAgainstXSD, isValidating } = useXMLValidation();
  const { parseXSD, isLoading: isParsingXSD } = useXSDParser();
  const {
    generatedTemplate, isGenerating,
    generateDetailedTemplate, getSchemaStructure, resetGeneration,
  } = useXMLGeneration();

  // Estado local do schema atual (sempre fresco, nunca stale)
  const [currentSchema, setCurrentSchema] = useState<XSDSchema | null>(null);
  const [schemaStructure, setSchemaStructure] = useState<string>('');
  const [parseError, setParseError] = useState<string | null>(null);

  // Sidebar resize
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragStartWidth = useRef(0);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragStartX.current = e.clientX;
    dragStartWidth.current = sidebarWidth;
    setIsDragging(true);

    const onMouseMove = (ev: MouseEvent) => {
      const delta = ev.clientX - dragStartX.current;
      const next = Math.min(Math.max(dragStartWidth.current + delta, 180), 640);
      setSidebarWidth(next);
    };
    const onMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [sidebarWidth]);

  // Ref para detectar quando xsdContent realmente muda
  const prevXsdContentRef = useRef<string>('');

  // Detectar tab da URL
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'generate') {
      setActiveTab('generate');
    }
  }, [searchParams]);

  // SEMPRE reanalisar XSD quando o conteúdo mudar
  useEffect(() => {
    if (!xsdContent) {
      setCurrentSchema(null);
      setSchemaStructure('');
      setParseError(null);
      resetGeneration();
      prevXsdContentRef.current = '';
      return;
    }

    // Evitar re-parse desnecessário se o conteúdo não mudou
    if (xsdContent === prevXsdContentRef.current) return;
    prevXsdContentRef.current = xsdContent;

    // Resetar estado anterior
    setCurrentSchema(null);
    setParseError(null);
    resetGeneration();

    parseXSD(xsdContent).then((parsedSchema) => {
      if (parsedSchema) {
        setCurrentSchema(parsedSchema);
        setXSDSchema(parsedSchema);
        setSchemaStructure(getSchemaStructure(parsedSchema));
      }
    }).catch((err) => {
      setParseError(err instanceof Error ? err.message : 'Erro ao processar XSD');
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xsdContent]);

  // Gerar template quando aba "generate" é ativada E o schema está pronto
  useEffect(() => {
    if (activeTab === 'generate' && currentSchema && !generatedTemplate && !isGenerating) {
      generateDetailedTemplate(currentSchema);
    }
  }, [activeTab, currentSchema, generatedTemplate, isGenerating, generateDetailedTemplate]);

  // Validar XML quando mudar
  useEffect(() => {
    const validateAsync = async () => {
      if (!xmlContent) return;

      if (xsdContent && currentSchema) {
        const result = await validateXMLAgainstXSD(xmlContent, xsdContent);
        setValidationResult(result);
      } else {
        const result = await validateXML(xmlContent);
        setValidationResult(result);
      }
    };

    const timer = setTimeout(validateAsync, 800);
    return () => clearTimeout(timer);
  }, [xmlContent, xsdContent, currentSchema, validateXML, validateXMLAgainstXSD, setValidationResult]);

  const handleXMLChange = (content: string) => setXMLContent(content);

  const handleXSDChange = (content: string) => {
    setXSDContent(content);
    // O useEffect acima vai detectar a mudança e reanalisar
  };

  const handleUseTemplate = (template: string) => {
    setXMLContent(template);
    setActiveTab('validate');
  };

  const handleRegenerateTemplate = () => {
    if (currentSchema) {
      resetGeneration();
      // O useEffect vai disparar geração após reset
      setTimeout(() => generateDetailedTemplate(currentSchema), 50);
    }
  };

  const handleDownloadXML = () => {
    if (!xmlContent) return;
    const el = document.createElement('a');
    el.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(xmlContent));
    el.setAttribute('download', 'document.xml');
    document.body.appendChild(el);
    el.click();
    document.body.removeChild(el);
  };

  const handleDownloadXSD = () => {
    if (!xsdContent) return;
    const el = document.createElement('a');
    el.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(xsdContent));
    el.setAttribute('download', 'schema.xsd');
    document.body.appendChild(el);
    el.click();
    document.body.removeChild(el);
  };

  return (
    <div className="editor-page">
      <div className="editor-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/')} title="Voltar">
            ← Voltar
          </button>
          <h1>Editor XML</h1>
          <div className="header-actions">
            <button className="icon-btn" onClick={undo} disabled={undoStack.length === 0} title="Desfazer">↶</button>
            <button className="icon-btn" onClick={redo} disabled={redoStack.length === 0} title="Refazer">↷</button>
          </div>
        </div>
      </div>

      <div className={`editor-container${isDragging ? ' is-resizing' : ''}`}>
        {/* Sidebar XSD */}
        <div className="editor-sidebar" style={{ width: sidebarWidth }}>
          <div className="sidebar-section">
            <h3>Schema XSD</h3>
            {!xsdContent ? (
              <FileUploader fileType="xsd" onFileUpload={(c) => handleXSDChange(c)} accept=".xsd,.xml" />
            ) : (
              <>
                <div className="file-loaded">
                  <span className="icon">{isParsingXSD ? '⏳' : currentSchema ? '✓' : '✕'}</span>
                  <span>{isParsingXSD ? 'Processando...' : currentSchema ? 'Schema carregado' : 'Erro no schema'}</span>
                  <button className="btn-small" onClick={() => handleXSDChange('')}>Remover</button>
                </div>
                {parseError && <p className="parse-error-msg">⚠️ {parseError}</p>}
              </>
            )}
          </div>

          {xsdContent && (
            <div className="sidebar-section">
              <div className="section-header">
                <h4>Visualizar XSD</h4>
                <button className="btn-download-small" onClick={handleDownloadXSD} title="Baixar XSD">⬇️</button>
              </div>
              <XMLEditor value={xsdContent} onChange={handleXSDChange} language="xml" height="280px" />
            </div>
          )}
        </div>

        {/* Painel principal */}
        <div className="editor-main">
          <div className="tabs">
            <button className={`tab ${activeTab === 'validate' ? 'active' : ''}`} onClick={() => setActiveTab('validate')}>
              🔍 Validar
            </button>
            <button className={`tab ${activeTab === 'preview' ? 'active' : ''}`} onClick={() => setActiveTab('preview')} disabled={!xmlContent}>
              👁️ Visualizar
            </button>
            <button className={`tab ${activeTab === 'generate' ? 'active' : ''}`} onClick={() => setActiveTab('generate')} disabled={!xsdContent}>
              ✨ Gerar Template {isParsingXSD && '(processando...)'}
            </button>
          </div>

          <div className="tab-content">
            {/* Aba Validar */}
            {activeTab === 'validate' && (
              <div className="tab-pane">
                <div className="xml-editor-section">
                  <div className="section-header">
                    <h3>XML Document</h3>
                    <div className="header-actions">
                      {xmlContent && <button className="btn-download-small" onClick={handleDownloadXML} title="Baixar XML">⬇️</button>}
                      <button className="btn-small" onClick={() => handleXMLChange('')} disabled={!xmlContent} title="Limpar">✕</button>
                    </div>
                  </div>
                  {!xmlContent ? (
                    <FileUploader fileType="xml" onFileUpload={(c) => handleXMLChange(c)} accept=".xml" />
                  ) : (
                    <XMLEditor value={xmlContent} onChange={handleXMLChange} language="xml" height="100%" />
                  )}
                </div>
                <div className="validation-section">
                  <h3>Resultado da Validação</h3>
                  <ErrorViewer validationResult={validationResult} isLoading={isValidating} />
                </div>
              </div>
            )}

            {/* Aba Visualizar */}
            {activeTab === 'preview' && (
              <div className="tab-pane">
                <div className="preview-section">
                  <h3>Visualização em Árvore</h3>
                  <XMLPreview xmlContent={xmlContent} isLoading={isValidating} />
                </div>
              </div>
            )}

            {/* Aba Gerar Template */}
            {activeTab === 'generate' && (
              <div className="tab-pane">
                <div className="generate-section">
                  <div className="section-header">
                    <h3>Gerador de Template</h3>
                    {currentSchema && !isGenerating && !isParsingXSD && (
                      <button className="btn-regenerate" onClick={handleRegenerateTemplate} title="Regenerar template">
                        🔄 Regenerar
                      </button>
                    )}
                  </div>
                  {isParsingXSD ? (
                    <div className="generating-msg">⏳ Processando schema XSD...</div>
                  ) : parseError ? (
                    <div className="error-msg">❌ Erro ao processar XSD: {parseError}</div>
                  ) : !currentSchema ? (
                    <div className="generating-msg">Carregue um arquivo XSD para gerar o template</div>
                  ) : (
                    <TemplateGenerator
                      template={generatedTemplate ?? undefined}
                      schemaStructure={schemaStructure}
                      onUseTemplate={handleUseTemplate}
                      isGenerating={isGenerating}
                      error={null}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorPage;

