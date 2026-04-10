/**
 * Página principal da aplicação
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUploader } from '../components/FileUploader/FileUploader';
import { useEditorStore } from '../context/editorStore';
import { useXSDParser } from '../hooks/useXSDParser';
import './MainPage.css';

export const MainPage: React.FC = () => {
  const navigate = useNavigate();
  const { setXMLContent, setXSDContent } = useEditorStore();
  const { parseXSD } = useXSDParser();
  const [uploadedXSD, setUploadedXSD] = useState<string>('');
  const [uploadedXML, setUploadedXML] = useState<string>('');

  const handleXSDUpload = async (content: string, fileName: string) => {
    setXSDContent(content);
    setUploadedXSD(fileName);

    // Fazer parse do XSD para validação
    await parseXSD(content);
  };

  const handleXMLUpload = (content: string, fileName: string) => {
    setXMLContent(content);
    setUploadedXML(fileName);
  };

  const handleContinue = () => {
    if (uploadedXSD || uploadedXML) {
      navigate('/editor');
    } else {
      alert('Por favor, carregue pelo menos um arquivo (XSD ou XML)');
    }
  };

  const handleGenerateTemplate = () => {
    if (!uploadedXSD) {
      alert('Por favor, carregue um arquivo XSD primeiro');
      return;
    }
    navigate('/editor?tab=generate');
  };

  return (
    <div className="main-page">
      <div className="container">
        <header className="page-header">
          <div className="header-content">
            <h1>Validador e Gerador de XML</h1>
            <p>Valide seus arquivos XML contra esquemas XSD e gere templates XML automaticamente</p>
          </div>
        </header>

        <div className="upload-section">
          <div className="upload-container">
            <div className="upload-column">
              <h2>Passo 1: XSD Schema</h2>
              <FileUploader
                fileType="xsd"
                onFileUpload={handleXSDUpload}
                accept=".xsd,.xml"
              />
              {uploadedXSD && (
                <div className="file-info success">
                  <span className="icon">✓</span>
                  <span>{uploadedXSD}</span>
                </div>
              )}
            </div>

            <div className="upload-column">
              <h2>Passo 2: XML Document (opcional)</h2>
              <FileUploader
                fileType="xml"
                onFileUpload={handleXMLUpload}
                accept=".xml"
              />
              {uploadedXML && (
                <div className="file-info success">
                  <span className="icon">✓</span>
                  <span>{uploadedXML}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="action-section">
          <h3>O que você quer fazer?</h3>
          <div className="action-buttons">
            <button
              className="action-btn validate-btn"
              onClick={handleContinue}
              disabled={!uploadedXSD && !uploadedXML}
            >
              <div className="btn-icon">🔍</div>
              <div className="btn-content">
                <h4>Validar XML</h4>
                <p>Valide um XML contra o XSD</p>
              </div>
            </button>

            <button
              className="action-btn generate-btn"
              onClick={handleGenerateTemplate}
              disabled={!uploadedXSD}
            >
              <div className="btn-icon">✨</div>
              <div className="btn-content">
                <h4>Gerar Template</h4>
                <p>Crie um template XML baseado no XSD</p>
              </div>
            </button>

            <button
              className="action-btn edit-btn"
              onClick={handleContinue}
              disabled={!uploadedXSD && !uploadedXML}
            >
              <div className="btn-icon">✏️</div>
              <div className="btn-content">
                <h4>Editor Completo</h4>
                <p>Acesse o editor com todas as funcionalidades</p>
              </div>
            </button>
          </div>
        </div>

        <div className="features-section">
          <h3>Recursos</h3>
          <div className="features-grid">
            <div className="feature-card">
              <h4>✓ Validação de XML</h4>
              <p>Valide seus arquivos XML contra esquemas XSD em tempo real</p>
            </div>
            <div className="feature-card">
              <h4>✨ Geração de Templates</h4>
              <p>Gere templates XML automaticamente a partir de esquemas XSD</p>
            </div>
            <div className="feature-card">
              <h4>🔍 Análise Detalhada</h4>
              <p>Receba erros e avisos detalhados com sugestões de correção</p>
            </div>
            <div className="feature-card">
              <h4>💾 Download e Cópia</h4>
              <p>Baixe e copie facilmente seus arquivos XML validados</p>
            </div>
          </div>
        </div>

        <footer className="page-footer">
          <p>&copy; 2024 Validador XML. Todos os direitos reservados.</p>
        </footer>
      </div>
    </div>
  );
};

export default MainPage;

