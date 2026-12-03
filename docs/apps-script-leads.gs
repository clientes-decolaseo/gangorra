/**
 * Recebe os leads do site (enviados por /api/contato), grava na planilha
 * e avisa por e-mail. Colar em: planilha > Extensões > Apps Script.
 *
 * Configuração (uma vez):
 *  1. Configurações do projeto (engrenagem) > Propriedades do script > adicionar:
 *       TOKEN        = um segredo longo e aleatório (o mesmo valor vai na Vercel)
 *       NOTIFY_EMAIL = contato@gangorraaudiodescricao.com.br
 *  2. Implantar > Nova implantação > tipo "App da Web"
 *       Executar como: Eu | Quem pode acessar: Qualquer pessoa
 *  3. Copiar a URL terminada em /exec para a Vercel (LEADS_WEBHOOK_URL).
 *
 * A cada mudança no código: Implantar > Gerenciar implantações > editar > nova versão.
 */

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var lock = LockService.getScriptLock();

  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    if (!props.getProperty('TOKEN') || data.token !== props.getProperty('TOKEN')) {
      return json_({ ok: false, error: 'unauthorized' });
    }

    lock.waitLock(10000);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    sheet.appendRow([
      new Date(),
      safe_(data.nome),
      safe_(data.email),
      safe_(data.telefone),
      safe_(data.empresa),
      safe_(data.mensagem),
      safe_(data.pagina),
    ]);
    lock.releaseLock();

    // O lead já está salvo; falha no e-mail não derruba a resposta.
    try {
      var to = props.getProperty('NOTIFY_EMAIL');
      if (to) {
        MailApp.sendEmail({
          to: to,
          replyTo: String(data.email || ''),
          subject: 'Contato pelo site: ' + oneLine_(data.nome),
          body: [
            'Nome: ' + data.nome,
            'E-mail: ' + data.email,
            'Telefone: ' + data.telefone,
            'Empresa: ' + (data.empresa || '—'),
            '',
            'Mensagem:',
            data.mensagem,
            '',
            'Página: ' + (data.pagina || '—'),
            'Planilha: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
          ].join('\n'),
        });
      }
    } catch (mailError) {
      console.error('Falha ao enviar e-mail: ' + mailError);
    }

    return json_({ ok: true });
  } catch (error) {
    try { lock.releaseLock(); } catch (ignored) {}
    console.error(error);
    return json_({ ok: false, error: 'server' });
  }
}

// Abrir a URL no navegador só confirma que o serviço está no ar.
function doGet() {
  return json_({ ok: true, service: 'leads-gangorra' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function oneLine_(value) {
  return String(value == null ? '' : value).replace(/[\r\n]+/g, ' ').slice(0, 100);
}

// Evita injeção de fórmula na planilha: texto que começa com = + - @ vira texto literal.
function safe_(value) {
  var text = String(value == null ? '' : value);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}
