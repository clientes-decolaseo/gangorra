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

Função serverless da Vercel (`api/contato.js`) que recebe o formulário de `/contato` e envia por e-mail via [Resend](https://resend.com).

Variáveis de ambiente (Vercel > Settings > Environment Variables, ambiente Production):

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `RESEND_API_KEY` | sim | Chave da API do Resend |
| `CONTACT_FROM` | não | Remetente verificado no Resend. Padrão: `Site Gangorra <site@gangorraaudiodescricao.com.br>` |
| `CONTACT_TO` | não | Destinatário. Padrão: `contato@gangorraaudiodescricao.com.br` |

Proteções: honeypot (`_gotcha`), tempo mínimo de preenchimento (`_t`, 3 s), limite de 5 envios por IP a cada 10 min (em memória, por instância), checagem de origem e validação no servidor. O `reply_to` do e-mail é o endereço de quem preencheu o formulário.

Sem `RESEND_API_KEY`, o endpoint responde 500 e o formulário orienta a usar o WhatsApp. Sucesso dispara o evento `form_submit_contato` no `dataLayer`.
