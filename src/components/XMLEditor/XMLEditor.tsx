/**
 * Componente editor de XML com Monaco
 */

import React, { useCallback } from 'react';
import Editor from '@monaco-editor/react';
import './XMLEditor.css';

interface XMLEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: 'xml' | 'json';
  readOnly?: boolean;
  height?: string;
  theme?: 'light' | 'vs-dark';
}

export const XMLEditor: React.FC<XMLEditorProps> = ({
  value,
  onChange,
  language = 'xml',
  readOnly = false,
  height = '100%',
  theme = 'vs-dark',
}) => {
  const handleChange = useCallback(
    (newValue: string | undefined) => {
      if (newValue !== undefined) {
        onChange(newValue);
      }
    },
    [onChange]
  );

  return (
    <div className="xml-editor">
      <Editor
        height={height}
        defaultLanguage={language}
        language={language}
        value={value}
        onChange={handleChange}
        theme={theme === 'light' ? 'vs-light' : 'vs-dark'}
        options={{
          minimap: { enabled: true },
          formatOnPaste: true,
          formatOnType: true,
          tabSize: 2,
          wordWrap: 'on',
          readOnly,
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
      />
    </div>
  );
};

export default XMLEditor;

