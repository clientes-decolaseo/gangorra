/** Mapeia o slug da coleção `services` para a página dedicada do serviço. */
const SERVICE_PAGES: Record<string, string> = {
  audiodescricao: '/servicos/audiodescricao',
  consultoria: '/servicos/consultoria-em-acessibilidade',
  'documentos-acessiveis': '/servicos/documentos-acessiveis',
  braille: '/servicos/impressao-em-braille',
  audiobooks: '/servicos/producao-de-audiobooks',
  'locacao-equipamentos': '/servicos/locacao-equipamentos-audiodescricao',
  'acessibilidade-cultural': '/servicos/acessibilidade-cultural',
  'inclusao-comunicacional': '/servicos/inclusao-comunicacional',
  validacao: '/servicos/validacao-de-acessibilidade',
};

export function servicePageHref(slug: string): string {
  return SERVICE_PAGES[slug] ?? '/servicos';
}

export const SERVICE_NAV = [
  { href: SERVICE_PAGES.audiodescricao, label: 'Audiodescrição' },
  { href: '/servicos/audiodescricao-teatro', label: 'Audiodescrição para teatro' },
  { href: '/servicos/audiodescricao-eventos', label: 'Audiodescrição para eventos' },
  { href: SERVICE_PAGES['locacao-equipamentos'], label: 'Locação de equipamentos' },
  { href: SERVICE_PAGES.consultoria, label: 'Consultoria em acessibilidade' },
  { href: SERVICE_PAGES['acessibilidade-cultural'], label: 'Acessibilidade cultural' },
  { href: SERVICE_PAGES['documentos-acessiveis'], label: 'Documentos acessíveis' },
  { href: SERVICE_PAGES.braille, label: 'Impressão em Braille' },
  { href: SERVICE_PAGES.audiobooks, label: 'Audiobook' },
  { href: SERVICE_PAGES.validacao, label: 'Validação de acessibilidade' },
  { href: SERVICE_PAGES['inclusao-comunicacional'], label: 'Inclusão comunicacional' },
] as const;
