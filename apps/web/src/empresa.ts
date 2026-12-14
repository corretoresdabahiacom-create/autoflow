/**
 * DADOS DA EMPRESA E REGRAS COMERCIAIS mostrados no rodapé e nas páginas legais.
 * Este é o ÚNICO arquivo a preencher: troque cada [MARCADOR] pelo dado real antes de publicar ou cobrar.
 * Os textos legais (Legal.tsx) são RASCUNHOS para revisão de advogado.
 */
export const EMPRESA = {
  produto: "AutoFlow",
  razaoSocial: "[RAZÃO SOCIAL]",
  cnpj: "[CNPJ]",
  endereco: "[ENDEREÇO COMPLETO]",
  emailContato: "[E-MAIL DE CONTATO]",
  telefone: "[TELEFONE]",
  /** Encarregado pelo tratamento de dados pessoais (DPO), exigido pela LGPD (art. 41). */
  encarregadoNome: "[NOME DO ENCARREGADO]",
  encarregadoEmail: "[E-MAIL DO ENCARREGADO]",
  /** Comarca do foro dos Termos de Uso. */
  foro: "[COMARCA DO FORO]",
} as const;

/** Regras que aparecem nos textos. Confirme cada uma: viram promessa ao cliente quando publicadas. */
export const REGRAS = {
  /** Reembolso integral se a oficina pedir o cancelamento até N dias após o primeiro pagamento. */
  reembolsoDias: 7,
  /** Prazo para exportar os dados depois que a assinatura termina. */
  exportarDadosDias: 30,
  /** Aviso prévio de mudança de preço ou destes termos. */
  avisoMudancaDias: 30,
  /** Prazo de resposta a pedidos de titulares (LGPD). Mesmo valor da fila de Privacidade. */
  respostaTitularDias: 15,
  /** Regras do sistema de cobrança (packages/shared/src/billing.ts; um teste confere): fatura gerada N dias antes da renovação e carência após o vencimento. */
  faturaAntesDias: 3,
  carenciaDias: 7,
} as const;

/** Versão vigente dos Termos e da Política (AAAA-MM-DD). Deve ser igual a TERMS_VERSION em packages/shared/src/legal.ts (um teste confere). */
export const VERSAO_DOS_TERMOS = "2026-12-14";

/** true enquanto algum campo de EMPRESA ainda estiver com [MARCADOR]. */
export const empresaIncompleta = Object.values(EMPRESA).some((v) => v.startsWith("["));
