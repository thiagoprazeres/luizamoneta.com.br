# luizamoneta.com.br

Site da [Dra. Luiza Moneta](https://luizamoneta.com.br), fisioterapeuta em Recife. O pré-atendimento coleta os dados do paciente, gera um resumo e permite continuar a conversa pelo WhatsApp.

## Início rápido

Use Node.js 24.15.0 ou superior da linha 24, npm e Google Chrome para os testes. O projeto foi validado com Node.js 24.24.0. Consulte a [tabela de compatibilidade do Angular](https://angular.dev/reference/versions) para outras versões do Node.js.

Na raiz do repositório, instale as dependências e crie o arquivo de configuração local.

```bash
npm ci
cp -n .env.example .env
```

Configure o `.env` antes de testar o envio de e-mails. O exemplo contém destinatários reais. Para desenvolvimento, use endereços de teste nos campos de destino, cópia oculta e alertas de abandono.

| Comando | Uso |
| --- | --- |
| `npm start` | Inicia o Netlify Dev com Angular e as três funções em [localhost:8888](http://localhost:8888). |
| `npm run start:app` | Inicia apenas o Angular em [localhost:4200](http://localhost:4200). |
| `npm run watch` | Recompila em modo de desenvolvimento ao salvar alterações. |
| `npm test` | Executa os testes em modo contínuo. |
| `npm run build` | Gera o build de produção. |

## Tecnologias

- Angular e CDK 22.3.3, CLI, Build e SSR 22.3.1, TypeScript 6.0.3.
- Tailwind CSS 4, daisyUI 5 e GSAP 3.
- Formulários reativos com Maskito Angular e Core 5.7.0 para telefones de 10 e 11 dígitos.
- Netlify Angular Runtime 4, Netlify Functions, OpenAI e Resend.

## Funcionalidades

- Landing page responsiva com conteúdo institucional.
- Fluxo de pré-atendimento conversacional com coleta de nome, idade, região, sintomas e contato.
- Extração e validação local de dados antes e depois da chamada ao backend.
- Fallback local para continuidade do atendimento quando a IA falha.
- Handoff para WhatsApp após finalização do pré-atendimento.
- Envio de resumo por e-mail para equipe e, quando aplicável, para o paciente.
- Envio de e-mail de debug para conversas não finalizadas.

## Como funciona o pré-atendimento

A interface coleta e valida os dados no navegador. O código compartilhado em [pre-atendimento-summary.ts](src/app/pre-atendimento-summary.ts) centraliza os tipos, a normalização, as validações e a montagem dos resumos.

As funções recebem requisições `POST` em `/.netlify/functions/<nome>`.

| Função | Comportamento |
| --- | --- |
| [pre-atendimento](netlify/functions/pre-atendimento.ts) | Retorna `shouldFinalize: false` enquanto faltam dados obrigatórios ou um contato válido. Quando os dados estão completos, calcula a triagem localmente e chama a OpenAI para redigir a resposta final. Se a chamada falhar ou retornar texto vazio, usa a resposta local. |
| [enviar-resumo-pre-atendimento](netlify/functions/enviar-resumo-pre-atendimento.ts) | Envia o resumo ao concluir a sessão (`finalize`) ou uma cópia solicitada pelo paciente (`user_copy`). |
| [debug-pre-atendimento-abandonado](netlify/functions/debug-pre-atendimento-abandonado.ts) | Recebe alertas de sessões incompletas após cinco minutos de inatividade ou ao sair da página. A deduplicação por `sessionId` vale apenas na instância em execução. |

A resposta de `pre-atendimento` inclui `reply`, `collectedData`, `missingFields`, `shouldFinalize`, `safetyNotice` e `triage`.

## Estrutura do Projeto

```text
.
├── netlify/functions/
│   ├── pre-atendimento.ts
│   ├── enviar-resumo-pre-atendimento.ts
│   └── debug-pre-atendimento-abandonado.ts
├── src/app/
│   ├── app.component.ts
│   ├── app.component.html
│   ├── pre-atendimento-summary.ts
│   └── *.spec.ts
├── public/
├── .env.example
├── netlify.toml
└── package.json
```

## Variáveis de ambiente

Use [`.env.example`](.env.example) como referência local. Em produção, configure as variáveis das funções na Netlify. Os grupos `OPENAI_IMAGE_*` e `OPENAI_VIDEO_*` são usados pelos scripts de mídia.

- `PRE_ATENDIMENTO_OPENAI_RAW_LOGS` controla os registros detalhados da integração. Mantenha `false` para evitar registrar dados de pacientes.

- `OPENAI_API_KEY`: chave da OpenAI usada pela função de pré-atendimento.
- `OPENAI_MODEL`: modelo da resposta final, com padrão `gpt-5-nano`.
- `OPENAI_IMAGE_MODEL`: modelo de imagem utilizado para gerar o avatar estático da Luiza IA (`gpt-image-1.5` por padrão).
- `OPENAI_IMAGE_SIZE`: tamanho do avatar estático (`1024x1024` por padrão).
- `OPENAI_IMAGE_QUALITY`: qualidade da imagem do avatar (`high` por padrão).
- `OPENAI_IMAGE_OUTPUT`: caminho do avatar gerado dentro do projeto.
- `OPENAI_IMAGE_BACKGROUND`: fundo da imagem (`opaque` por padrão).
- `OPENAI_VIDEO_MODEL`: modelo de vídeo utilizado pelo script institucional (`sora-2` por padrão).
- `OPENAI_VIDEO_FOCUS`: direção do vídeo (`institucional` ou `pre-atendimento`; o padrão atual do script é `institucional`).
- `OPENAI_VIDEO_SECONDS`: duração do vídeo institucional (`4`, `8` ou `12`; o padrão atual do script é `4`).
- `OPENAI_VIDEO_SIZE`: resolução do vídeo (`720x1280` por padrão).
- `OPENAI_VIDEO_OUTPUT`: caminho do MP4 gerado dentro do projeto.
- `OPENAI_VIDEO_REFERENCE`: imagem de referência opcional para guiar a identidade visual do vídeo. No fluxo institucional padrão, ela pode apontar para uma referência estética derivada da Dra. Luiza.
- `OPENAI_VIDEO_CLOSING_ART`: arte final opcional usada como fechamento oficial na versão editada do vídeo.
- `RESEND_API_KEY`: chave da API Resend para envio de e-mails.
- `PRE_ATENDIMENTO_EMAIL_FROM`: remetente utilizado nos e-mails transacionais.
- `PRE_ATENDIMENTO_EMAIL_TO`: destinatário principal do resumo de pré-atendimento.
- `PRE_ATENDIMENTO_EMAIL_BCC`: destinatário em cópia oculta do resumo de pré-atendimento.
- `PRE_ATENDIMENTO_EMAIL_REPLY_TO`: endereço de resposta dos e-mails enviados.
- `PRE_ATENDIMENTO_DEBUG_EMAIL_TO`: destinatário dos e-mails de debug de abandono.

## Testes e build

Para executar a suíte Jasmine/Karma uma vez no Chrome sem interface gráfica e gerar o build de produção, rode os comandos abaixo.

```bash
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
```

A suíte cobre o componente principal, as máscaras de telefone, a montagem dos resumos e as regras das funções. O [angular.json](angular.json) define um aviso em 500 kB e um erro em 1 MB para o pacote inicial.

## Publicação na Netlify

Cada push para `main` inicia um deploy de produção no [projeto da Netlify](https://app.netlify.com/projects/luizamoneta/deploys). A configuração em [netlify.toml](netlify.toml) executa `npm run build`, publica `dist/luizamoneta.com.br/browser` e carrega as funções de `netlify/functions`.

Após a publicação, confira se o commit publicado corresponde ao de `main` e se [a página inicial](https://luizamoneta.com.br/) e o [manifesto do service worker](https://luizamoneta.com.br/ngsw.json) carregam corretamente.

## Avatar e vídeo institucional

Para revisar os prompts e as configurações sem consumir créditos, use os comandos de simulação.

```bash
npm run generate:image:luiza-ia-avatar:dry
npm run generate:video:institucional:dry
npm run generate:video:luiza-ia:dry
```

Para gerar os arquivos, configure `OPENAI_API_KEY` e execute o comando desejado sem o sufixo `:dry`. A geração consome créditos.

O script de imagem salva o avatar em `public/assets/generated/luiza-ia-avatar.webp` e grava os metadados em JSON ao lado da imagem. O script de vídeo acompanha a renderização e baixa o MP4. O Git ignora os arquivos MP4 nessa pasta. Consulte o [guia de geração de vídeos](VIDEO_GENERATION.md) para escolher duração, resolução, referência visual e arte de fechamento.

## Arquivos Centrais

- `src/app/app.component.ts`: lógica principal da interface, chat, estado local e handoff para WhatsApp.
- `src/app/pre-atendimento-summary.ts`: tipos compartilhados, validações, normalização e montagem de resumos.
- `netlify/functions/pre-atendimento.ts`: triagem local e geração da resposta final.
- `netlify/functions/enviar-resumo-pre-atendimento.ts`: envio do resumo do pré-atendimento por e-mail.
- `netlify/functions/debug-pre-atendimento-abandonado.ts`: envio de debug para sessões não finalizadas.
