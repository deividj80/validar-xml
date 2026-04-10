/**
 * Store global de estado usando Zustand
 */

import { create } from 'zustand';
import { XMLEditorState, ValidationResult, XSDSchema } from '../types/validation.types';

interface EditorStore extends XMLEditorState {
  // XML State
  setXMLContent: (content: string) => void;
  setXSDContent: (content: string) => void;

  // Validation
  setValidationResult: (result: ValidationResult) => void;

  // Generation
  setGeneratedTemplate: (template: string) => void;

  // Metadata
  xsdSchema?: XSDSchema;
  setXSDSchema: (schema: XSDSchema) => void;

  // State management
  resetState: () => void;
  markDirty: () => void;
  markClean: () => void;

  // History (basic)
  undoStack: string[];
  redoStack: string[];
  undo: () => void;
  redo: () => void;
}

const initialState: XMLEditorState = {
  xmlContent: '',
  xsdContent: '',
  validationResult: undefined,
  generatedTemplate: undefined,
  lastModified: new Date(),
  isDirty: false,
};

export const useEditorStore = create<EditorStore>((set) => ({
  ...initialState,
  undoStack: [],
  redoStack: [],

  setXMLContent: (content: string) =>
    set((prevState) => ({
      xmlContent: content,
      isDirty: true,
      lastModified: new Date(),
      undoStack: [...prevState.undoStack.slice(-50), prevState.xmlContent], // Manter últimas 50 ações
      redoStack: [],
    })),

  setXSDContent: (content: string) =>
    set({
      xsdContent: content,
      isDirty: true,
      lastModified: new Date(),
      xsdSchema: undefined, // Limpar schema anterior quando XSD muda
    }),

  setValidationResult: (result: ValidationResult) =>
    set({
      validationResult: result,
    }),

  setGeneratedTemplate: (template: string) =>
    set({
      generatedTemplate: template,
    }),

  setXSDSchema: (schema: XSDSchema) =>
    set({
      xsdSchema: schema,
    }),

  resetState: () => set(initialState),

  markDirty: () =>
    set({
      isDirty: true,
      lastModified: new Date(),
    }),

  markClean: () =>
    set({
      isDirty: false,
    }),

  undo: () =>
    set((state) => {
      if (state.undoStack.length === 0) return state;

      const previousContent = state.undoStack[state.undoStack.length - 1];
      const newUndoStack = state.undoStack.slice(0, -1);

      return {
        xmlContent: previousContent,
        undoStack: newUndoStack,
        redoStack: [...state.redoStack, state.xmlContent],
      };
    }),

  redo: () =>
    set((state) => {
      if (state.redoStack.length === 0) return state;

      const nextContent = state.redoStack[state.redoStack.length - 1];
      const newRedoStack = state.redoStack.slice(0, -1);

      return {
        xmlContent: nextContent,
        redoStack: newRedoStack,
        undoStack: [...state.undoStack, state.xmlContent],
      };
    }),
}));

