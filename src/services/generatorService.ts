/**
 * Serviço para geração de templates XML a partir de XSD
 */

import { XSDSchema, XSDElement, GeneratorOptions } from '../types/validation.types';

export class XMLGeneratorService {
  /**
   * Gera um template XML a partir de um schema XSD
   */
  static generateXMLTemplate(
    schema: XSDSchema,
    options: Partial<GeneratorOptions> = {}
  ): string {
    const defaults: GeneratorOptions = {
      includeComments: true,
      includeExampleValues: true,
      minimalOutput: false,
      namespacePrefixes: {},
    };

    const finalOptions = { ...defaults, ...options };

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';

    if (schema.targetNamespace && finalOptions.includeComments) {
      xml += `<!-- Schema: ${schema.name} -->\n`;
      xml += `<!-- Namespace: ${schema.targetNamespace} -->\n\n`;
    }

    // Verificar se há elementos raiz
    if (schema.elements.length > 0) {
      const rootElement = schema.elements[0];
      xml += this.generateElementXML(rootElement, schema, 0, finalOptions, new Set());
    }
    // Se não há elementos raiz, tentar usar um complexType como raiz
    else if (schema.complexTypes.length > 0) {
      const rootType = schema.complexTypes[0];
      const rootElement: XSDElement = {
        name: rootType.name.toLowerCase(),
        type: rootType.name,
        minOccurs: 1,
        maxOccurs: 1,
        nillable: false,
        children: rootType.elements,
      };
      xml += this.generateElementXML(rootElement, schema, 0, finalOptions, new Set());
    }
    else {
      xml += '<root></root>\n';
    }

    return xml;
  }

  /**
   * Resolve o complexType referenciado por um elemento (suporta prefixos de namespace)
   */
  private static resolveComplexType(element: XSDElement, schema: XSDSchema) {
    if (!element.type) return null;
    // Remover prefixo de namespace (ex: "tns:PessoaType" -> "PessoaType")
    const typeName = element.type.includes(':') ? element.type.split(':').pop()! : element.type;
    return schema.complexTypes.find((ct) => ct.name === typeName) ?? null;
  }

  /**
   * Gera XML para um elemento individual
   */
  private static generateElementXML(
    element: XSDElement,
    schema: XSDSchema,
    depth: number,
    options: GeneratorOptions,
    visited: Set<string> = new Set()
  ): string {
    const indent = '  '.repeat(depth);
    let xml = '';

    if (options.includeComments && element.annotation) {
      xml += `${indent}<!-- ${element.annotation} -->\n`;
    }

    const elementName = element.name;
    if (!elementName) return xml;

    // Prevenir recursão infinita
    const typeKey = element.type ?? elementName;
    if (visited.has(typeKey) && depth > 1) {
      return `${indent}<!-- ${elementName} (recursivo, omitido) -->\n`;
    }
    const nextVisited = new Set(visited).add(typeKey);

    // Filhos diretos (inline complexType)
    const directChildren = element.children ?? [];

    // Filhos via referência de tipo
    const referencedType = this.resolveComplexType(element, schema);
    const typeChildren = referencedType?.elements ?? [];

    const children = directChildren.length > 0 ? directChildren : typeChildren;
    const hasChildren = children.length > 0;

    if (hasChildren) {
      if (options.includeComments && element.type) {
        xml += `${indent}<!-- tipo: ${element.type} -->\n`;
      }
      xml += `${indent}<${elementName}>\n`;
      children.forEach((child) => {
        xml += this.generateElementXML(child, schema, depth + 1, options, nextVisited);
      });
      xml += `${indent}</${elementName}>\n`;
    } else {
      const exampleValue = options.includeExampleValues
        ? this.getExampleValue(element, schema)
        : '';

      xml += `${indent}<${elementName}>${exampleValue}</${elementName}>\n`;
    }

    return xml;
  }

  /**
   * Gera um valor exemplo para um elemento baseado em seu tipo
   */
  private static getExampleValue(element: XSDElement, schema: XSDSchema): string {
    if (!element.type) {
      return 'valor de exemplo';
    }

    // Buscar tipo simples no schema
    const simpleType = schema.simpleTypes.find((st) => st.name === element.type);

    if (simpleType?.restriction?.enumerations && simpleType.restriction.enumerations.length > 0) {
      return simpleType.restriction.enumerations[0];
    }

    // Valores exemplo baseados em tipo XSD comum
    const typeExamples: Record<string, string> = {
      'xs:string': 'texto de exemplo',
      'xs:int': '123',
      'xs:integer': '456',
      'xs:float': '123.45',
      'xs:decimal': '100.00',
      'xs:boolean': 'true',
      'xs:date': '2024-01-01',
      'xs:dateTime': '2024-01-01T12:00:00Z',
      'xs:time': '12:00:00',
      'xs:email': 'exemplo@email.com',
      'xs:anyURI': 'http://exemplo.com',
      string: 'texto de exemplo',
      int: '123',
      integer: '456',
      float: '123.45',
      decimal: '100.00',
      boolean: 'true',
      date: '2024-01-01',
      dateTime: '2024-01-01T12:00:00Z',
    };

    return typeExamples[element.type] || 'valor';
  }

  /**
   * Gera um template XML minimalista
   */
  static generateMinimalTemplate(schema: XSDSchema): string {
    return this.generateXMLTemplate(schema, {
      includeComments: false,
      includeExampleValues: false,
      minimalOutput: true,
    });
  }

  /**
   * Gera um template XML com comentários extensos
   */
  static generateDetailedTemplate(schema: XSDSchema): string {
    return this.generateXMLTemplate(schema, {
      includeComments: true,
      includeExampleValues: true,
      minimalOutput: false,
    });
  }

  /**
   * Gera um XML com valores customizados
   */
  static generateCustomTemplate(
    schema: XSDSchema,
    elementValues: Record<string, string>
  ): string {
    // Implementação básica - pode ser expandida
    let template = this.generateXMLTemplate(schema, {
      includeComments: false,
      includeExampleValues: true,
    });

    // Substituir valores customizados
    Object.entries(elementValues).forEach(([elementName, value]) => {
      const regex = new RegExp(
        `<${elementName}>.*?</${elementName}>`,
        'g'
      );
      template = template.replace(regex, `<${elementName}>${value}</${elementName}>`);
    });

    return template;
  }

  /**
   * Obtém a estrutura do schema em formato hierárquico para exibição
   */
  static getSchemaStructure(schema: XSDSchema): string {
    let structure = `Schema: ${schema.name}\n`;

    if (schema.targetNamespace) {
      structure += `Namespace: ${schema.targetNamespace}\n\n`;
    }

    structure += 'Elementos:\n';
    schema.elements.forEach((el) => {
      structure += this.formatElementStructure(el, 1);
    });

    if (schema.complexTypes.length > 0) {
      structure += '\nTipos Complexos:\n';
      schema.complexTypes.forEach((ct) => {
        structure += `  - ${ct.name}${ct.annotation ? ` (${ct.annotation})` : ''}\n`;
      });
    }

    if (schema.simpleTypes.length > 0) {
      structure += '\nTipos Simples:\n';
      schema.simpleTypes.forEach((st) => {
        structure += `  - ${st.name}${st.annotation ? ` (${st.annotation})` : ''}\n`;
      });
    }

    return structure;
  }

  /**
   * Formata elementos para exibição em árvore
   */
  private static formatElementStructure(element: XSDElement, depth: number): string {
    const indent = '  '.repeat(depth);
    const required = element.minOccurs && element.minOccurs > 0 ? '' : '?';
    const max = element.maxOccurs === 'unbounded' ? '+' : '';

    let structure = `${indent}- ${element.name}${required}${max}${element.type ? ` (${element.type})` : ''}\n`;

    if (element.children && element.children.length > 0) {
      element.children.forEach((child) => {
        structure += this.formatElementStructure(child, depth + 1);
      });
    }

    return structure;
  }
}

