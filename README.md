# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## Formulário de contato (`/api/contato`)

Função serverless da Vercel (`api/contato.js`) que recebe o formulário de `/contato`, valida e repassa o lead a um Google Apps Script (`docs/apps-script-leads.gs`). O script grava uma linha na planilha **Leads do site — Gangorra Audiodescrição** e avisa por e-mail em contato@gangorraaudiodescricao.com.br (com `reply_to` do cliente).

Variáveis de ambiente (Vercel > Settings > Environment Variables, Production):

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `LEADS_WEBHOOK_URL` | sim | URL `/exec` da implantação do Apps Script |
| `LEADS_WEBHOOK_TOKEN` | sim | Segredo igual à propriedade `TOKEN` do Apps Script |

A URL do Apps Script fica só no servidor (diferente de chamar o script direto do navegador), então robôs não conseguem gravar na planilha sem passar pela validação e pelo anti-spam.

Proteções: honeypot (`_gotcha`), tempo mínimo de preenchimento (`_t`, 3 s), limite de 5 envios por IP a cada 10 min (em memória, por instância), checagem de origem, validação no servidor e proteção contra injeção de fórmula na planilha.

Sem as variáveis, o endpoint responde 500 e o formulário orienta a usar o WhatsApp. Sucesso dispara o evento `form_submit_contato` no `dataLayer`.
