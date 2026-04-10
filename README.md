# Validador e Gerador de XML com React

Uma aplicação React moderna para validar arquivos XML contra esquemas XSD e gerar templates XML automaticamente.

## 🎯 Características

- ✅ **Validação de XML**: Valide seus arquivos XML com análise detalhada de erros
- ✨ **Geração de Templates**: Crie templates XML automaticamente a partir de esquemas XSD
- 🔍 **Análise em Tempo Real**: Validação contínua enquanto você edita
- 👁️ **Visualização em Árvore**: Veja a estrutura hierárquica do seu XML
- 💾 **Download e Cópia**: Baixe e copie facilmente seus arquivos
- ↶/↷ **Undo/Redo**: Desfaça e refaça suas edições
- 📱 **Responsivo**: Funciona perfeitamente em desktop e mobile

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 16+ 
- npm ou yarn

### Instalação

1. Clone o repositório:
```bash
git clone <seu-repositorio>
cd validador-xml
```

2. Instale as dependências:
```bash
npm install
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

4. Abra seu navegador em `http://localhost:3000`

## 📦 Dependências Principais

- **React 19.2+**: Framework UI
- **TypeScript**: Tipagem estática
- **Vite**: Build tool moderno
- **React Router**: Roteamento
- **Zustand**: Gerenciamento de estado
- **Monaco Editor**: Editor de código
- **xml2js**: Parsing e conversão de XML
- **React Hot Toast**: Notificações

## 📁 Estrutura do Projeto

```
src/
├── components/
│   ├── FileUploader/       # Upload de arquivos com drag-drop
│   ├── XMLEditor/          # Editor com Monaco
│   ├── ErrorViewer/        # Visualização de erros
│   ├── XMLPreview/         # Preview em árvore
│   ├── TemplateGenerator/  # Geração de templates
│   └── Layout/             # Componentes de layout
├── hooks/
│   ├── useXMLValidation.ts    # Hook para validação
│   ├── useXSDParser.ts        # Hook para parsing XSD
│   └── useXMLGeneration.ts    # Hook para geração
├── services/
│   ├── xmlService.ts          # Serviço de operações XML
│   ├── xsdService.ts          # Serviço de parsing XSD
│   └── generatorService.ts    # Serviço de geração
├── types/
│   └── validation.types.ts    # Tipos TypeScript
├── context/
│   └── editorStore.ts         # Store Zustand
├── pages/
│   ├── MainPage.tsx           # Página inicial
│   └── EditorPage.tsx         # Editor completo
├── App.tsx                    # Componente raiz
└── main.tsx                   # Entry point
```

## 🔧 Como Usar

### 1. Página Inicial

- Upload do arquivo XSD (obrigatório para validação)
- Upload do arquivo XML (opcional)
- Escolha entre validar, gerar template ou abrir editor

### 2. Validação de XML

1. Carregue um arquivo XSD
2. Carregue um arquivo XML
3. A validação ocorre automaticamente
4. Veja os erros e avisos detalhados
5. Baixe o arquivo validado se desejado

### 3. Geração de Templates

1. Carregue um arquivo XSD
2. Clique em "Gerar Template"
3. Escolha o tipo de template:
   - **Template Completo**: Inclui comentários e valores exemplo
   - **Template Minimalista**: Apenas estrutura
4. Use o template ou modifique conforme necessário

### 4. Editor Completo

- Abas para validação, visualização e geração
- Editor de código com syntax highlighting
- Validação em tempo real
- Preview em árvore
- Undo/Redo integrado

## 📖 Guia de Desenvolvimento

### Adicionar Novo Componente

1. Crie uma pasta em `src/components/NomeComponente`
2. Crie `NomeComponente.tsx` (componente React)
3. Crie `NomeComponente.css` (estilos)
4. Exporte o componente em `index.tsx`

```typescript
// src/components/MeuComponente/MeuComponente.tsx
import React from 'react';
import './MeuComponente.css';

export const MeuComponente: React.FC = () => {
  return <div>Meu Componente</div>;
};
```

### Adicionar Novo Hook

1. Crie o arquivo em `src/hooks/useNomeHook.ts`
2. Implemente o hook com lógica reutilizável

```typescript
// src/hooks/useMeuHook.ts
import { useState, useCallback } from 'react';

export const useMeuHook = () => {
  const [state, setState] = useState(null);

  const doSomething = useCallback(() => {
    // lógica
  }, []);

  return { state, doSomething };
};
```

### Adicionar Novo Serviço

1. Crie o arquivo em `src/services/meuService.ts`
2. Implemente como classe estática

```typescript
// src/services/meuService.ts
export class MeuService {
  static metodo() {
    // implementação
  }
}
```

## 🧪 Validação e Tipos

### Tipos Suportados

```typescript
ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  summary: {
    totalErrors: number;
    totalWarnings: number;
    parsedSuccessfully: boolean;
  };
}

XSDSchema {
  name: string;
  targetNamespace?: string;
  elements: XSDElement[];
  complexTypes: XSDComplexType[];
  simpleTypes: XSDSimpleType[];
  groups: XSDGroup[];
}
```

## 🎨 Customização

### Temas

O projeto usa um gradiente roxo como tema padrão. Para customizar:

1. Edite as cores em `src/App.css`
2. Modifique os arquivos CSS dos componentes

### Estilos Globais

- Cores primárias: `#667eea`, `#764ba2`
- Cor de sucesso: `#28a745`
- Cor de erro: `#dc3545`
- Cor de aviso: `#ffc107`

## 📊 Exemplos de Uso

### Validar XML Programaticamente

```typescript
import { XMLService } from './services/xmlService';
import { useXMLValidation } from './hooks/useXMLValidation';

const { validateXML } = useXMLValidation();

const result = await validateXML(xmlContent);
console.log(result.isValid); // true/false
console.log(result.errors);   // array de erros
```

### Gerar Template

```typescript
import { useXMLGeneration } from './hooks/useXMLGeneration';

const { generateDetailedTemplate } = useXMLGeneration();

const template = await generateDetailedTemplate(schema);
console.log(template); // XML string
```

### Usar Store de Estado

```typescript
import { useEditorStore } from './context/editorStore';

const { xmlContent, setXMLContent } = useEditorStore();

const handleChange = (newContent) => {
  setXMLContent(newContent);
};
```

## 🚢 Build e Deploy

### Build para Produção

```bash
npm run build
```

Gera pasta `dist/` pronta para deploy.

### Preview Local

```bash
npm run preview
```

Testa a build localmente.

### Deploy no Vercel

```bash
# Conectar seu repositório do GitHub
# Vercel detectará automaticamente Vite
npm install -g vercel
vercel
```

### Deploy Alternativo (GitHub Pages)

```bash
npm run build
# Fazer push da pasta dist/ para branch gh-pages
```

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Roadmap

- [ ] Fase 2: Validação avançada contra XSD completo
- [ ] Fase 3: Testes unitários e E2E
- [ ] Fase 4: Suporte para múltiplos namespaces
- [ ] Fase 5: Web Workers para arquivos grandes
- [ ] Fase 6: Histórico de validações
- [ ] Fase 7: Integração com APIs externas
- [ ] Fase 8: Temas escuros

## 📄 Licença

Este projeto está licenciado sob a licença ISC - veja o arquivo LICENSE para detalhes.

## 👨‍💻 Autor

Seu Nome - [@seu_twitter](https://twitter.com/seu_twitter)

## 🙏 Agradecimentos

- React team
- Vite contributors
- xml2js maintainers
- Monaco Editor

## 💬 Suporte

Tem dúvidas? Abra uma issue no GitHub!

---

**Última atualização**: Abril 2024

