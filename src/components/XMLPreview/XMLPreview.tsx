/**
 * Componente para visualizar XML em árvore interativa
 */

import React, { useEffect, useState } from 'react';
import './XMLPreview.css';

interface XMLPreviewProps {
  xmlContent: string;
  isLoading?: boolean;
}

interface TreeNode {
  name: string;
  value?: string;
  attributes?: Record<string, string>;
  children?: TreeNode[];
}

/** Converte um Element DOM recursivamente em TreeNode */
function buildTreeFromDOM(el: Element): TreeNode {
  const attrs: Record<string, string> = {};
  for (let i = 0; i < el.attributes.length; i++) {
    const a = el.attributes[i];
    attrs[a.name] = a.value;
  }

  const childElements = Array.from(el.children);

  // Valor de texto direto (sem sub-elementos)
  const textValue =
    childElements.length === 0 ? el.textContent?.trim() || undefined : undefined;

  return {
    name: el.localName,
    value: textValue,
    attributes: Object.keys(attrs).length > 0 ? attrs : undefined,
    children: childElements.length > 0 ? childElements.map(buildTreeFromDOM) : undefined,
  };
}

/** Item de nó da árvore */
const TreeNodeItem: React.FC<{ node: TreeNode; depth?: number }> = ({ node, depth = 0 }) => {
  const [collapsed, setCollapsed] = useState(false);
  const paddingLeft = depth * 20;
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="tree-item">
      <div
        className={`tree-row ${hasChildren ? 'has-children' : ''}`}
        style={{ paddingLeft: `${paddingLeft}px` }}
        onClick={() => hasChildren && setCollapsed((c) => !c)}
      >
        <span className="tree-caret">
          {hasChildren ? (collapsed ? '▶' : '▼') : '◦'}
        </span>

        <span className="tag-open">&lt;</span>
        <span className="tag-name">{node.name}</span>

        {node.attributes &&
          Object.entries(node.attributes).map(([k, v]) => (
            <span key={k} className="tag-attr">
              &nbsp;<span className="attr-name">{k}</span>
              =&quot;<span className="attr-value">{v}</span>&quot;
            </span>
          ))}

        <span className="tag-open">&gt;</span>

        {/* Valor inline (elemento folha) */}
        {node.value && !hasChildren && (
          <span className="tag-value"> {node.value} </span>
        )}

        {!hasChildren && (
          <span className="tag-close">&lt;/{node.name}&gt;</span>
        )}
      </div>

      {/* Filhos */}
      {hasChildren && !collapsed && (
        <>
          <div>
            {node.children!.map((child, i) => (
              <TreeNodeItem key={`${child.name}-${i}`} node={child} depth={depth + 1} />
            ))}
          </div>
          <div className="tree-row closing-tag" style={{ paddingLeft: `${paddingLeft}px` }}>
            <span className="tree-caret">&nbsp;</span>
            <span className="tag-close">&lt;/{node.name}&gt;</span>
          </div>
        </>
      )}
    </div>
  );
};

export const XMLPreview: React.FC<XMLPreviewProps> = ({ xmlContent, isLoading = false }) => {
  const [tree, setTree] = useState<TreeNode | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  useEffect(() => {
    if (!xmlContent.trim()) {
      setTree(null);
      setParseError(null);
      return;
    }

    setIsParsing(true);
    setParseError(null);

    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlContent, 'application/xml');
      const parseErrEl = doc.querySelector('parsererror');
      if (parseErrEl) {
        setParseError(parseErrEl.textContent?.trim() ?? 'XML inválido');
        setIsParsing(false);
        return;
      }
      setTree(buildTreeFromDOM(doc.documentElement));
    } catch (err: any) {
      setParseError(err?.message ?? 'Erro ao processar XML');
    } finally {
      setIsParsing(false);
    }
  }, [xmlContent]);

  if (isLoading || isParsing) {
    return <div className="xml-preview loading">⏳ Processando XML...</div>;
  }

  if (!xmlContent.trim()) {
    return <div className="xml-preview empty">Nenhum XML para visualizar</div>;
  }

  if (parseError) {
    return <div className="xml-preview error-state">⚠️ XML inválido: {parseError}</div>;
  }

  if (!tree) {
    return <div className="xml-preview loading">Aguardando...</div>;
  }

  return (
    <div className="xml-preview">
      <div className="tree-toolbar">
        <span className="tree-hint">Clique nos nós para expandir/recolher</span>
      </div>
      <div className="tree-view">
        <TreeNodeItem node={tree} />
      </div>
    </div>
  );
};

export default XMLPreview;

