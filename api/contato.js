// Função serverless da Vercel: recebe o formulário de /contato, valida e repassa o lead
// ao Google Apps Script, que grava na planilha de leads e avisa por e-mail
// (código do script em docs/apps-script-leads.gs).
//
// Variáveis de ambiente (Vercel > Settings > Environment Variables):
//   LEADS_WEBHOOK_URL    (obrigatória) URL /exec da implantação do Apps Script
//   LEADS_WEBHOOK_TOKEN  (obrigatória) segredo igual ao TOKEN das propriedades do script

const ALLOWED_HOSTS = new Set([
  'gangorraaudiodescricao.com.br',
  'www.gangorraaudiodescricao.com.br',
]);

const MIN_FILL_MS = 3000; // formulário preenchido rápido demais = robô
const RATE_LIMIT_MAX = 5; // envios por IP por janela
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

// Limite em memória: vale por instância da função (proteção básica, não absoluta).
const hits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 1000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > RATE_LIMIT_MAX;
}

function isAllowedOrigin(req) {
  const source = req.headers.origin || req.headers.referer;
  if (!source) return false;
  try {
    const { hostname } = new URL(source);
    return (
      ALLOWED_HOSTS.has(hostname) ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      /^gangorra[a-z0-9-]*\.vercel\.app$/.test(hostname)
    );
  } catch {
    return false;
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Campos de uma linha só: remove quebras de linha e controles (evita injeção de cabeçalho).
function oneLine(value, max) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .trim()
    .slice(0, max);
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return Object.fromEntries(new URLSearchParams(req.body));
    }
  }
  return {};
}

function wantsJson(req) {
  return String(req.headers.accept || '').includes('application/json');
}

function respond(req, res, status, payload) {
  if (wantsJson(req)) return res.status(status).json(payload);
  const ok = status < 400;
  const title = ok ? 'Mensagem enviada' : 'Não foi possível enviar';
  return res
    .status(status)
    .setHeader('Content-Type', 'text/html; charset=utf-8')
    .send(
      `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Gangorra</title></head><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem;line-height:1.6"><h1>${title}</h1><p>${escapeHtml(payload.message)}</p><p><a href="/contato">Voltar para a página de contato</a></p></body></html>`,
    );
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(req, res, 405, { ok: false, message: 'Método não permitido.' });
  }

  if (!isAllowedOrigin(req)) {
    return respond(req, res, 403, { ok: false, message: 'Origem não autorizada.' });
  }

  const ip =
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'desconhecido';
  if (isRateLimited(ip)) {
    return respond(req, res, 429, {
      ok: false,
      message: 'Muitas tentativas. Aguarde alguns minutos ou fale conosco pelo WhatsApp.',
    });
  }

  const body = await readBody(req);

  // Anti-spam: honeypot preenchido ou formulário enviado rápido demais.
  // Responde como sucesso para não dar pista ao robô, mas não envia nada.
  const startedAt = Number(body._t);
  const tooFast = Number.isFinite(startedAt) && startedAt > 0 && Date.now() - startedAt < MIN_FILL_MS;
  if (String(body._gotcha ?? '').trim() !== '' || tooFast) {
    return respond(req, res, 200, { ok: true, message: 'Mensagem enviada. Responderemos em até 1 dia útil.' });
  }

  const nome = oneLine(body.nome, 100);
  const email = oneLine(body.email, 150);
  const telefone = oneLine(body.telefone, 40);
  const empresa = oneLine(body.empresa, 100);
  const pagina = oneLine(body.pagina, 200);
  const mensagem = String(body.mensagem ?? '').replace(/\u0000/g, '').trim().slice(0, 5000);

  const errors = {};
  if (nome.length < 2) errors.nome = 'Informe seu nome.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Informe um e-mail válido.';
  if (telefone.replace(/\D/g, '').length < 8) errors.telefone = 'Informe um telefone com DDD.';
  if (mensagem.length < 10) errors.mensagem = 'Escreva uma mensagem com pelo menos 10 caracteres.';
  if (Object.keys(errors).length > 0) {
    return respond(req, res, 400, {
      ok: false,
      message: 'Confira os campos destacados.',
      errors,
    });
  }

  const webhookUrl = process.env.LEADS_WEBHOOK_URL;
  const webhookToken = process.env.LEADS_WEBHOOK_TOKEN;
  if (!webhookUrl || !webhookToken) {
    console.error('[contato] LEADS_WEBHOOK_URL ou LEADS_WEBHOOK_TOKEN não configurada.');
    return respond(req, res, 500, {
      ok: false,
      message: 'Envio temporariamente indisponível. Fale conosco pelo WhatsApp.',
    });
  }

  const failure = () =>
    respond(req, res, 502, {
      ok: false,
      message: 'Não foi possível enviar agora. Tente novamente ou fale conosco pelo WhatsApp.',
    });

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token: webhookToken, nome, email, telefone, empresa, mensagem, pagina }),
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => null);

    if (!response.ok || !result || result.ok !== true) {
      console.error('[contato] Apps Script recusou o lead:', response.status, JSON.stringify(result));
      return failure();
    }
  } catch (error) {
    console.error('[contato] Falha ao chamar o Apps Script:', error);
    return failure();
  }

  return respond(req, res, 200, {
    ok: true,
    message: 'Mensagem enviada. Responderemos em até 1 dia útil.',
  });
}
