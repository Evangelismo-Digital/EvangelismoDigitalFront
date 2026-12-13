# Evangelismo Digital

Site de evangelismo digital publicado em [findhope.digital](https://www.findhope.digital): artigos sobre fé e razão, formulário de contato e busca das igrejas mais próximas por CEP.

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · Vercel.

## Rodando localmente

Requisitos: Node.js 22 e npm.

```bash
npm ci
cp .env.example .env      # preencha CONFIG_API_URL e CONFIG_WEB3FORMS_ACCESS_KEY
npm run dev               # http://localhost:3000
```

Build de produção: `npm run build && npm start`.

## Testes

| Comando | O que roda |
|---|---|
| `npm test` / `npm run test:coverage` | Vitest (unidade e integração, com MSW); a cobertura mínima é verificada |
| `npm run test:e2e` | Playwright contra o build de produção (backend simulado) |
| `npm run test:a11y` | Verificações de acessibilidade (axe-core WCAG 2.2 AA, teclado, foco) |
| `npm run test:keyboard` | Navegação por teclado em todos os dispositivos emulados (desktop, tablet, celulares) |
| `npm run test:visual` | Regressão visual (use `npm run test:visual:update` para gerar as referências em Docker) |
| `scripts/playwright-docker.sh` | Toda a matriz do CI (Chromium, Firefox e WebKit, 9 tamanhos de tela) na imagem oficial do Playwright |
| `npm run validate` | Tipos, lint, testes com cobertura, build e E2E |
| `npm run test:api` / `npm run test:e2e:real` | Contra o backend real rodando localmente (opcional) |

Detalhes em [`docs/testing.md`](docs/testing.md). O CI (`.github/workflows/ci.yml`) roda tudo isso em cada pull request.
