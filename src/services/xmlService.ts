/**
 * Serviço para operações com XML — usando DOMParser (browser-native)
 */

import { ValidationError, ValidationResult } from '../types/validation.types';

export class XMLService {
  /**
   * Parseia XML string usando DOMParser do browser
   */
  static parseXML(xmlContent: string): Document {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlContent, 'application/xml');
    const parseErrEl = doc.querySelector('parsererror');
    if (parseErrEl) {
      throw new Error(`XML inválido: ${parseErrEl.textContent?.trim()}`);
    }
    return doc;
  }

  /**
   * Formata XML para melhor legibilidade
   */
  static formatXML(xmlContent: string): string {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlContent, 'application/xml');
      const parseErrEl = doc.querySelector('parsererror');
      if (parseErrEl) return xmlContent;

      // Serializar com indentação via XSLTProcessor ou manualmente
      const serializer = new XMLSerializer();
      const raw = serializer.serializeToString(doc);
      return this.indentXML(raw);
    } catch {
      return xmlContent;
    }
  }

  /** Indenta XML manualmente */
  private static indentXML(xml: string): string {
    let indent = 0;
    const result: string[] = [];
    const pad = (n: number) => '  '.repeat(n);

    xml
      .replace(/>\s*</g, '>\n<')
      .split('\n')
      .forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        if (trimmed.startsWith('</')) {
          indent = Math.max(0, indent - 1);
          result.push(pad(indent) + trimmed);
        } else if (trimmed.startsWith('<') && !trimmed.startsWith('<?') && !trimmed.endsWith('/>') && !trimmed.includes('</')) {
          result.push(pad(indent) + trimmed);
          indent++;
        } else {
          result.push(pad(indent) + trimmed);
        }
      });

    return result.join('\n');
  }

  /**
   * Valida se o conteúdo é um XML bem-formado usando DOMParser
   */
  static isValidXML(xmlContent: string): ValidationResult {
    const errors: ValidationError[] = [];

    if (!xmlContent.trim()) {
      errors.push({ id: 'empty', line: 1, column: 1, message: 'Conteúdo XML está vazio', severity: 'error' });
      return { isValid: false, errors, warnings: [], summary: { totalErrors: 1, totalWarnings: 0, parsedSuccessfully: false } };
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlContent, 'application/xml');
    const parseErrEl = doc.querySelector('parsererror');

    if (parseErrEl) {
      // Tentar extrair linha/coluna da mensagem de erro
      const errText = parseErrEl.textContent?.trim() ?? 'XML inválido';
      const lineMatch = errText.match(/[Ll]ine\s+(\d+)/);
      const colMatch = errText.match(/[Cc]olumn\s+(\d+)/);
      errors.push({
        id: 'parse-error',
        line: lineMatch ? parseInt(lineMatch[1]) : 1,
        column: colMatch ? parseInt(colMatch[1]) : 1,
        message: errText.split('\n')[0],
        severity: 'error',
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings: [],
      summary: { totalErrors: errors.length, totalWarnings: 0, parsedSuccessfully: errors.length === 0 },
    };
  }

  /**
   * Extrai metadados do XML (root, namespaces)
   */
  static getXMLMetadata(xmlContent: string): { root: string; namespaces: Record<string, string> } {
    const nsRegex = /xmlns(?::(\w+))?="([^"]*)"/g;
    const rootRegex = /<(\w+(?::\w+)?)/;

    const rootMatch = xmlContent.match(rootRegex);
    const root = rootMatch ? rootMatch[1] : 'unknown';

    const namespaces: Record<string, string> = {};
    let m;
    while ((m = nsRegex.exec(xmlContent)) !== null) {
      namespaces[m[1] || 'default'] = m[2];
    }

    return { root, namespaces };
  }

  /**
   * Minifica XML
   */
  static minifyXML(xmlContent: string): string {
    return xmlContent.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
  }
}
