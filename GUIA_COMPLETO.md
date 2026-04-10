# Guia Completo de Uso

## Índice

1. [Instalação](#instalação)
2. [Primeiro Uso](#primeiro-uso)
3. [Funcionalidades Detalhadas](#funcionalidades-detalhadas)
4. [Exemplos Práticos](#exemplos-práticos)
5. [Troubleshooting](#troubleshooting)
6. [FAQ](#faq)

## Instalação

### Requisitos Mínimos

- Node.js 16.0.0+
- npm 8.0.0+ ou yarn 1.22.0+
- Navegador moderno (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/seu-usuario/validador-xml.git
   cd validador-xml
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

4. **Acesse no navegador:**
   ```
   http://localhost:3000
   ```

A aplicação será aberta automaticamente em seu navegador padrão.

## Primeiro Uso

### Cenário 1: Validar um XML Existente

1. Na página inicial, clique em **"Carregar arquivo XSD"**
2. Selecione seu arquivo `.xsd` ou arraste para a área
3. Clique em **"Carregar arquivo XML"**
4. Selecione seu arquivo `.xml`
5. Clique no botão **"🔍 Validar XML"**
6. Revise os resultados na aba **Validação**

### Cenário 2: Gerar um Template XML

1. Carregue um arquivo XSD (veja Cenário 1, passos 1-2)
2. Clique no botão **"✨ Gerar Template"**
3. Visualize o template gerado
4. Use as opções:
   - **📋 Copiar**: Copie para a área de transferência
   - **⬇️ Baixar**: Baixe como arquivo `.xml`
   - **✓ Usar**: Use como base no editor

### Cenário 3: Editar e Validar

1. Faça os cenários 1 e 2
2. Clique em **"✏️ Editor Completo"**
3. Edite o XML no painel esquerdo
4. Veja os erros na aba **Validação**
5. Visualize a estrutura na aba **Visualizar**

## Funcionalidades Detalhadas

### 1. Upload de Arquivos

#### FileUploader (Upload com Drag-Drop)

```typescript
// Suporta dois métodos:
// 1. Clique para selecionar
// 2. Arraste e solte
```

**Tipos aceitos:**
- XSD: `.xsd`, `.xml`
- XML: `.xml`

**Tamanho máximo:** Sem limite (recomendado: < 50MB)

### 2. Validação de XML

A validação ocorre em três níveis:

#### Nível 1: Validação de Estrutura
```xml
<!-- Verifica se é bem-formado -->
<?xml version="1.0"?>
<root>
  <elemento>valor</elemento>
</root>
```

Erros detectados:
- [ ] Tags desbalanceadas
- [ ] Atributos sem aspas
- [ ] Caracteres inválidos
- [ ] Declarações duplicadas

#### Nível 2: Validação Contra XSD
```typescript
// Compara estrutura com schema
// Valida tipos de dados
// Verifica minOccurs/maxOccurs
```

#### Nível 3: Análise de Conteúdo
```typescript
// Valida valores contra restrições
// Verifica enumerações
// Valida padrões (regex)
```

### 3. Geração de Templates

Três tipos de templates:

**1. Template Detalhado**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!-- Schema: pessoas -->
<!-- Namespace: http://exemplo.com/pessoas -->

<pessoas>
  <!-- Lista de pessoas -->
  <pessoa>
    <!-- Nome da pessoa -->
    <nome>texto de exemplo</nome>
    <idade>25</idade>
  </pessoa>
</pessoas>
```

**2. Template Minimalista**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<pessoas>
  <pessoa>
    <nome></nome>
    <idade></idade>
  </pessoa>
</pessoas>
```

**3. Template Customizado** (em desenvolvimento)
```typescript
// Permite customizar valores e opções
```

### 4. Editor Monaco

**Recursos:**
- Syntax highlighting para XML
- Autocompletar básico
- Formatação automática
- Minimap
- Word wrap automático

**Atalhos:**
```
Ctrl+Z / Cmd+Z      = Desfazer
Ctrl+Shift+Z / Cmd+Shift+Z = Refazer
Ctrl+/ / Cmd+/      = Comentar/Descomentar
Ctrl+Shift+F / Cmd+Shift+F = Formatar
```

### 5. Visualizador em Árvore

Mostra estrutura hierárquica:
```
▼ root
  ▼ pessoa
    ▼ nome
      texto de exemplo
    ▼ idade
      25
  ▼ pessoa
    ▼ nome
      outro exemplo
```

Recursos:
- Expandir/recolher nós
- Navegação por cliques
- Destaque ao passar o mouse

## Exemplos Práticos

### Exemplo 1: Validar Nota Fiscal

**Arquivo XSD:** `nfe.xsd`
```xml
<?xml version="1.0"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="nfe">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="numero" type="xs:integer"/>
        <xs:element name="cliente" type="xs:string"/>
        <xs:element name="valor" type="xs:decimal"/>
      </xs:sequence>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

**Arquivo XML válido:** `nfe.xml`
```xml
<?xml version="1.0" encoding="UTF-8"?>
<nfe>
  <numero>12345</numero>
  <cliente>Empresa XYZ</cliente>
  <valor>1500.50</valor>
</nfe>
```

**Resultado:** ✅ Validado com sucesso

### Exemplo 2: Gerar Template para Pedido

**Arquivo XSD:** `pedido.xsd`
```xml
<?xml version="1.0"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="pedido">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="id" type="xs:string"/>
        <xs:element name="itens">
          <xs:complexType>
            <xs:sequence>
              <xs:element name="item" maxOccurs="unbounded">
                <xs:complexType>
                  <xs:sequence>
                    <xs:element name="produto" type="xs:string"/>
                    <xs:element name="quantidade" type="xs:integer"/>
                    <xs:element name="preco" type="xs:decimal"/>
                  </xs:sequence>
                </xs:complexType>
              </xs:element>
            </xs:sequence>
          </xs:complexType>
        </xs:element>
      </xs:sequence>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

**Template gerado:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<pedido>
  <id>valor</id>
  <itens>
    <item>
      <produto>texto de exemplo</produto>
      <quantidade>123</quantidade>
      <preco>100.00</preco>
    </item>
  </itens>
</pedido>
```

### Exemplo 3: Corrigir XML Inválido

**XML com erros:**
```xml
<?xml version="1.0"?>
<pessoa>
  <nome>João</nome
  <idade>30
</pessoa>
```

**Erros encontrados:**
- ❌ Linha 3: Tag `<nome>` não fechada
- ❌ Linha 4: Tag `<idade>` não fechada

**XML corrigido:**
```xml
<?xml version="1.0"?>
<pessoa>
  <nome>João</nome>
  <idade>30</idade>
</pessoa>
```

## Troubleshooting

### Problema: "Erro ao fazer parse do XSD"

**Causas possíveis:**
1. Arquivo XSD corrompido
2. Encoding errado
3. Caracteres especiais não suportados

**Solução:**
1. Verifique se o arquivo é um XSD válido
2. Salve em UTF-8
3. Use um validador XSD online para testar

### Problema: "XML não valida contra XSD"

**Causas possíveis:**
1. Elemento faltando
2. Tipo de dado incorreto
3. Atributo obrigatório ausente

**Solução:**
1. Revise a mensagem de erro detalhadamente
2. Gere um template a partir do XSD
3. Copie a estrutura do template

### Problema: "O navegador ficou lento"

**Causas possíveis:**
1. Arquivo XML muito grande (> 50MB)
2. XSD muito complexo
3. Memória insuficiente

**Solução:**
1. Divida o arquivo em partes menores
2. Use um computador com mais RAM
3. Feche outras abas/aplicações

### Problema: "Erro de CORS ao fazer upload"

**Causa:** Tentando fazer upload de arquivo local via servidor remoto

**Solução:** Use a versão local (`npm run dev`)

## FAQ

### P: Qual é o tamanho máximo de arquivo suportado?

**R:** Tecnicamente ilimitado, mas recomendamos < 50MB para melhor performance. Arquivos maiores podem exigir mais processamento.

### P: Meus dados são enviados para um servidor?

**R:** Não! Tudo funciona localmente no seu navegador. Nenhum dado é enviado para nenhum servidor.

### P: Posso usar em produção?

**R:** Sim, recomendamos fazer build e deploy via Vercel, Netlify ou seu servidor próprio.

### P: Como fazer deploy?

**R:** Veja seção "Build e Deploy" no README.md principal

### P: É possível validar em lote?

**R:** Não (na versão atual). Isso será adicionado em futuras versões.

### P: Suporta XSD com imports?

**R:** Parcialmente. XSD simples funcionam, mas imports complexos podem ter limitações.

### P: Posso customizar as cores?

**R:** Sim! Edite `src/App.css` e os arquivos CSS dos componentes.

### P: Como adicionar meu próprio tema?

**R:** Crie um arquivo `theme-custom.css` e importe em `App.css`. Veja exemplos nos arquivos CSS existentes.

### P: É possível validar XML contra múltiplos XSD?

**R:** Não (na versão atual), mas isso está no roadmap.

### P: Suporta WSDL?

**R:** Não (na versão atual), apenas XSD.

### P: Como reportar um bug?

**R:** Abra uma issue no GitHub com:
1. Descrição do problema
2. Passos para reproduzir
3. Seu arquivo XSD/XML (se possível)
4. Navegador e versão do SO

### P: Como fazer uma sugestão de feature?

**R:** Abra uma discussion no GitHub ou envie um email.

---

**Precisa de ajuda?** Entre em contato via GitHub Issues!

