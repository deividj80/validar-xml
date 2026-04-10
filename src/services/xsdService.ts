/**
 * Serviço para operações com XSD — usando DOMParser (browser-native, sem dependências Node.js)
 */

import {
  XSDSchema,
  XSDElement,
  XSDComplexType,
  XSDSimpleType,
  XSDAttribute,
  XSDGroup,
} from '../types/validation.types';

/** Namespace URI do XML Schema */
const XSD_NS = 'http://www.w3.org/2001/XMLSchema';

/** Helper: retorna o primeiro filho com o localName informado */
function childByName(parent: Element, localName: string): Element | null {
  for (const child of Array.from(parent.children)) {
    if (child.localName === localName) return child;
  }
  return null;
}

/** Helper: retorna todos os filhos com o localName informado */
function childrenByName(parent: Element, localName: string): Element[] {
  return Array.from(parent.children).filter((c) => c.localName === localName);
}

/** Helper: extrai texto de xs:annotation/xs:documentation */
function extractAnnotation(el: Element): string | undefined {
  const ann = childByName(el, 'annotation');
  if (!ann) return undefined;
  const doc = childByName(ann, 'documentation');
  return doc?.textContent?.trim() || undefined;
}

export class XSDService {
  /**
   * Parseia um arquivo XSD usando DOMParser (browser-native)
   */
  static async parseXSD(xsdContent: string): Promise<XSDSchema> {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xsdContent, 'application/xml');

    // Verificar erros de parse
    const parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      const msg = parseErr.textContent?.replace(/\n/g, ' ').trim() ?? 'XML inválido';
      throw new Error(`XML inválido: ${msg}`);
    }

    // Encontrar o elemento raiz xs:schema
    const schemaEl = doc.documentElement;
    if (!schemaEl || schemaEl.localName !== 'schema') {
      throw new Error('Nenhum elemento xs:schema encontrado no arquivo');
    }

    return {
      name: schemaEl.getAttribute('name') ?? 'unnamed',
      targetNamespace: schemaEl.getAttribute('targetNamespace') ?? undefined,
      elements: this.extractElements(schemaEl),
      complexTypes: this.extractComplexTypes(schemaEl),
      simpleTypes: this.extractSimpleTypes(schemaEl),
      groups: this.extractGroups(schemaEl),
    };
  }

  // ─── Extratores de nível top ────────────────────────────────────────────────

  private static extractElements(schema: Element): XSDElement[] {
    return childrenByName(schema, 'element').map((el) => this.parseElement(el));
  }

  private static extractComplexTypes(schema: Element): XSDComplexType[] {
    return childrenByName(schema, 'complexType').map((ct) => this.parseComplexType(ct));
  }

  private static extractSimpleTypes(schema: Element): XSDSimpleType[] {
    return childrenByName(schema, 'simpleType').map((st) => this.parseSimpleType(st));
  }

  private static extractGroups(schema: Element): XSDGroup[] {
    return childrenByName(schema, 'group').map((g) => this.parseGroup(g));
  }

  // ─── Parsers individuais ────────────────────────────────────────────────────

  private static parseElement(el: Element): XSDElement {
    const name = el.getAttribute('name') ?? '';
    const type = el.getAttribute('type') ?? undefined;
    const minOccurs = parseInt(el.getAttribute('minOccurs') ?? '1');
    const maxOccursRaw = el.getAttribute('maxOccurs');
    const maxOccurs: number | 'unbounded' =
      maxOccursRaw === 'unbounded' ? 'unbounded' : parseInt(maxOccursRaw ?? '1');

    return {
      name,
      type,
      minOccurs,
      maxOccurs,
      nillable: el.getAttribute('nillable') === 'true',
      default: el.getAttribute('default') ?? undefined,
      annotation: extractAnnotation(el),
      children: this.extractChildElements(el),
    };
  }

  private static parseComplexType(ct: Element): XSDComplexType {
    const name = ct.getAttribute('name') ?? '';
    const elements = this.extractElementsFromSequenceOrChoice(ct);
    return {
      name,
      mixed: ct.getAttribute('mixed') === 'true',
      elements,
      attributes: this.extractAttributes(ct),
      annotation: extractAnnotation(ct),
    };
  }

  private static parseSimpleType(st: Element): XSDSimpleType {
    const name = st.getAttribute('name') ?? '';
    const restriction = childByName(st, 'restriction');
    return {
      name,
      annotation: extractAnnotation(st),
      restriction: restriction ? this.parseRestriction(restriction) : undefined,
    };
  }

  private static parseGroup(g: Element): XSDGroup {
    return {
      name: g.getAttribute('name') ?? '',
      elements: this.extractElementsFromSequenceOrChoice(g),
      choice: !!childByName(g, 'choice'),
    };
  }

  // ─── Extratores de sequência / choice ──────────────────────────────────────

  /** Extrai elementos de xs:sequence ou xs:choice dentro de um complexType/group */
  private static extractElementsFromSequenceOrChoice(parent: Element): XSDElement[] {
    const sequence = childByName(parent, 'sequence');
    const choice = childByName(parent, 'choice');
    const container = sequence ?? choice;
    if (!container) return [];
    return childrenByName(container, 'element').map((el) => this.parseElement(el));
  }

  /** Extrai elementos filhos de um elemento com complexType inline */
  private static extractChildElements(el: Element): XSDElement[] {
    const inlineComplex = childByName(el, 'complexType');
    if (!inlineComplex) return [];
    return this.extractElementsFromSequenceOrChoice(inlineComplex);
  }

  // ─── Atributos e restrições ─────────────────────────────────────────────────

  private static extractAttributes(parent: Element): XSDAttribute[] {
    return childrenByName(parent, 'attribute').map((attr) => ({
      name: attr.getAttribute('name') ?? '',
      type: attr.getAttribute('type') ?? undefined,
      use: (attr.getAttribute('use') ?? 'optional') as 'required' | 'optional' | 'prohibited',
      default: attr.getAttribute('default') ?? undefined,
      annotation: extractAnnotation(attr),
    }));
  }

  private static parseRestriction(restriction: Element) {
    const base = restriction.getAttribute('base') ?? '';

    const enumerations = childrenByName(restriction, 'enumeration')
      .map((e) => e.getAttribute('value') ?? '');

    const patterns = childrenByName(restriction, 'pattern')
      .map((p) => p.getAttribute('value') ?? '');

    return {
      base,
      enumerations,
      patterns,
      minInclusive: childByName(restriction, 'minInclusive')?.getAttribute('value') ?? undefined,
      maxInclusive: childByName(restriction, 'maxInclusive')?.getAttribute('value') ?? undefined,
      minLength: parseInt(childByName(restriction, 'minLength')?.getAttribute('value') ?? '0'),
      maxLength: parseInt(childByName(restriction, 'maxLength')?.getAttribute('value') ?? '0'),
    };
  }

  // ─── Validação básica ───────────────────────────────────────────────────────

  static validateXMLAgainstXSD(xmlContent: string, xsdSchema: XSDSchema): any {
    const errors: any[] = [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlContent, 'application/xml');

    const parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      return {
        valid: false,
        errors: [{ message: 'XML inválido: ' + parseErr.textContent, line: 1, column: 1, severity: 'error' }],
        warnings: [],
      };
    }

    const rootElement = doc.documentElement;
    const expectedRoot = xsdSchema.elements[0]?.name;
    if (expectedRoot && rootElement.localName !== expectedRoot) {
      errors.push({
        message: `Elemento raiz esperado: <${expectedRoot}>, encontrado: <${rootElement.localName}>`,
        line: 1,
        column: 1,
        severity: 'error',
      });
    }

    return { valid: errors.length === 0, errors, warnings: [] };
  }
}
