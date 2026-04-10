/**
 * Tipos para validação e gerenciamento de XML/XSD
 */

export interface ValidationError {
  id: string;
  line: number;
  column: number;
  message: string;
  severity: 'error' | 'warning' | 'info';
  element?: string;
  suggestion?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  summary: {
    totalErrors: number;
    totalWarnings: number;
    parsedSuccessfully: boolean;
  };
}

export interface XMLFileData {
  name: string;
  content: string;
  size: number;
  uploadDate: Date;
  type: 'xml' | 'xsd';
}

export interface XSDSchema {
  name: string;
  targetNamespace?: string;
  elements: XSDElement[];
  complexTypes: XSDComplexType[];
  simpleTypes: XSDSimpleType[];
  groups: XSDGroup[];
}

export interface XSDElement {
  name: string;
  type?: string;
  minOccurs?: number;
  maxOccurs?: number | string;
  nillable?: boolean;
  default?: string;
  annotation?: string;
  children?: XSDElement[];
}

export interface XSDComplexType {
  name: string;
  mixed?: boolean;
  elements: XSDElement[];
  attributes: XSDAttribute[];
  annotation?: string;
}

export interface XSDSimpleType {
  name: string;
  restriction?: {
    base: string;
    patterns?: string[];
    enumerations?: string[];
    minInclusive?: string;
    maxInclusive?: string;
    minLength?: number;
    maxLength?: number;
  };
  annotation?: string;
}

export interface XSDAttribute {
  name: string;
  type?: string;
  use?: 'required' | 'optional' | 'prohibited';
  default?: string;
  annotation?: string;
}

export interface XSDGroup {
  name: string;
  elements: XSDElement[];
  choice?: boolean;
}

export interface GeneratorOptions {
  includeComments: boolean;
  includeExampleValues: boolean;
  minimalOutput: boolean;
  namespacePrefixes: Record<string, string>;
}

export interface XMLEditorState {
  xmlContent: string;
  xsdContent: string;
  validationResult?: ValidationResult;
  generatedTemplate?: string;
  lastModified: Date;
  isDirty: boolean;
}

