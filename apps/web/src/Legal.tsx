import type { ReactNode } from "react";
import { EMPRESA, REGRAS, VERSAO_DOS_TERMOS, empresaIncompleta } from "./empresa";
import { Rodape } from "./Rodape";

/*
 * PÁGINAS PÚBLICAS LEGAIS: /privacidade, /termos, /cookies e /cancelamento.
 * RASCUNHO para revisão de advogado: não é aconselhamento jurídico. Dados da empresa e prazos vêm de empresa.ts.
 * Ao mudar o texto de forma relevante, troque VERSAO_DOS_TERMOS (empresa.ts) e TERMS_VERSION (packages/shared/src/legal.ts).
 */

export type PaginaLegal = "privacidade" | "termos" | "cookies" | "cancelamento";
export const ROTAS_LEGAIS: Record<string, PaginaLegal> = { "/privacidade": "privacidade", "/termos": "termos", "/cookies": "cookies", "/cancelamento": "cancelamento" };

const dataVersao = new Date(`${VERSAO_DOS_TERMOS}T12:00:00`).toLocaleDateString("pt-BR");
const E = EMPRESA;
const quem = `${E.razaoSocial}, CNPJ ${E.cnpj}, ${E.endereco}`;

function Pagina({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (<>
    <header><a href="/"><strong>{E.produto}</strong></a></header>
    <main className="legal">
      <h1>{titulo}</h1>
      <p className="muted">Versão de {dataVersao}.</p>
      {empresaIncompleta && <p className="card" role="note">Texto em preparação: os dados da empresa ainda não foram preenchidos.</p>}
      {children}
    </main>
    <Rodape />
  </>);
}

function Privacidade() {
  return (
    <Pagina titulo="Política de Privacidade">
      <p>Esta política explica quais dados o {E.produto} coleta, para quê, com quem compartilha e como você exerce seus direitos pela Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).</p>

      <h2>1. Quem trata os seus dados</h2>
      <ul>
        <li><strong>Dados da oficina e da equipe</strong> (cadastro, acesso e cobrança): {quem} é a <strong>controladora</strong>.</li>
        <li><strong>Dados dos clientes das oficinas</strong> (nome, telefone, e-mail, veículo, placa e serviços): a <strong>oficina</strong> é a controladora e decide como usá-los; o {E.produto} é <strong>operador</strong> e trata esses dados só para prestar o serviço à oficina.</li>
        <li><strong>Encarregado (DPO):</strong> {E.encarregadoNome}, {E.encarregadoEmail}.</li>
      </ul>

      <h2>2. Quais dados coletamos e para quê</h2>
      <div className="tabela"><table>
        <thead><tr><th scope="col">Dado</th><th scope="col">Para que usamos</th><th scope="col">Base legal (LGPD)</th></tr></thead>
        <tbody>
          <tr><td>E-mail, senha (guardada só como código irreversível) e, se ativada, chave do autenticador (criptografada)</td><td>Criar e proteger o seu acesso</td><td>Execução de contrato (art. 7º, V)</td></tr>
          <tr><td>Nome e identificador da oficina, unidades, equipe e permissões</td><td>Prestar o serviço contratado</td><td>Execução de contrato (art. 7º, V)</td></tr>
          <tr><td>Plano, faturas e pagamentos da assinatura</td><td>Cobrança e obrigações fiscais</td><td>Contrato e obrigação legal (art. 7º, II e V)</td></tr>
          <tr><td>Registros de acesso: data e hora, endereço IP (guardado com código irreversível), navegador</td><td>Segurança, prevenção de fraude e guarda exigida pelo Marco Civil da Internet (art. 15)</td><td>Obrigação legal e legítimo interesse (art. 7º, II e IX)</td></tr>
          <tr><td>Clientes da oficina: nome, telefone, e-mail, veículo, placa, orçamentos, fotos e mensagens</td><td>Ordem de serviço, orçamento, aprovação, comunicação e garantia</td><td>Definida pela oficina (em geral, execução de contrato)</td></tr>
          <tr><td>Aprovação de orçamento: versão, horário, IP com código irreversível e navegador</td><td>Provar o que foi aprovado</td><td>Exercício regular de direitos (art. 7º, VI)</td></tr>
          <tr><td>Mensagens de marketing enviadas pela oficina</td><td>Campanhas da oficina</td><td>Consentimento do cliente (art. 7º, I), colhido pela oficina</td></tr>
        </tbody></table></div>
      <p>Não usamos Google Analytics, Meta Pixel nem outra ferramenta de rastreamento ou publicidade. Não vendemos dados.</p>

      <h2>3. Com quem compartilhamos</h2>
      <p>Só com fornecedores necessários para o serviço funcionar: hospedagem e banco de dados (Cloudflare e o provedor de Postgres), envio de e-mail, envio de mensagens (WhatsApp, da Meta, quando a oficina ativa), meio de pagamento da assinatura e verificação antirrobô (Cloudflare Turnstile). Alguns desses fornecedores podem guardar dados fora do Brasil, com as garantias do art. 33 da LGPD. Também compartilhamos quando a lei ou uma autoridade exigir.</p>

      <h2>4. Por quanto tempo guardamos</h2>
      <p>Enquanto a conta estiver ativa e, depois, pelo prazo que a lei exige: registros de acesso por 6 meses (Marco Civil), documentos financeiros e ordens de serviço por 5 anos (prazos fiscais e do Código de Defesa do Consumidor). Ao fim desses prazos, os dados são apagados ou anonimizados. Após o cancelamento, a oficina pode exportar os dados por {REGRAS.exportarDadosDias} dias.</p>

      <h2>5. Seus direitos</h2>
      <p>Você pode pedir: confirmação de que tratamos seus dados, acesso, correção, anonimização ou eliminação, portabilidade, informação sobre compartilhamento e revogação de consentimento (art. 18). Escreva para {E.encarregadoEmail}. Respondemos em até {REGRAS.respostaTitularDias} dias. Se você é cliente de uma oficina, fale primeiro com ela: é ela quem decide sobre os seus dados, e o {E.produto} a ajuda a atender o pedido. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>

      <h2>6. Segurança</h2>
      <p>Cada oficina só enxerga os próprios dados (isolamento no banco de dados), senhas são guardadas com código forte e irreversível, as sessões usam cookies protegidos e os acessos ficam registrados. Nenhum sistema é infalível: se houver incidente com risco relevante, avisaremos a ANPD e as pessoas afetadas no prazo da lei.</p>

      <h2>7. Cookies</h2>
      <p>Usamos só cookies necessários para manter você conectado. Veja a <a href="/cookies">Política de Cookies</a>.</p>

      <h2>8. Mudanças nesta política</h2>
      <p>Publicamos aqui a versão vigente com a data. Mudanças relevantes são avisadas com {REGRAS.avisoMudancaDias} dias de antecedência e pedem um novo aceite na próxima entrada.</p>
    </Pagina>
  );
}

function Termos() {
  return (
    <Pagina titulo="Termos de Uso">
      <h2>1. Quem somos</h2>
      <p>{quem} ("{E.produto}"). Contato: {E.emailContato}, {E.telefone}. Oferecemos um sistema on-line de gestão para oficinas mecânicas (o "Serviço").</p>

      <h2>2. Quem pode usar</h2>
      <p>Empresas e profissionais autônomos, maiores de 18 anos, com poderes para contratar (o "Cliente"). Ao criar a senha e marcar a caixa de aceite, você concorda com estes Termos e com a <a href="/privacidade">Política de Privacidade</a>.</p>

      <h2>3. Conta e acesso</h2>
      <p>O Cliente responde pelas pessoas que convida, pela guarda das senhas e pelas permissões que concede. Avise-nos logo se suspeitar de uso indevido.</p>

      <h2>4. Planos, preço e renovação</h2>
      <ul>
        <li>O preço de cada plano, o período (mensal ou anual) e a <strong>data e o valor da próxima renovação</strong> aparecem na tela <strong>Assinatura</strong>, dentro do sistema, antes de qualquer cobrança.</li>
        <li>A assinatura <strong>renova automaticamente</strong> pelo mesmo período e pelo preço vigente do plano. A fatura da renovação é gerada {REGRAS.faturaAntesDias} dias antes do fim do período.</li>
        <li>Mudança de preço é avisada com {REGRAS.avisoMudancaDias} dias de antecedência e só vale a partir da renovação seguinte ao aviso.</li>
        <li>Subir de plano: paga-se só a diferença proporcional do período. Descer de plano: vale a partir da próxima renovação.</li>
        <li>Fatura vencida: o Serviço segue funcionando por {REGRAS.carenciaDias} dias de carência; depois, o acesso é suspenso até o pagamento. Os dados <strong>não são apagados</strong> pela suspensão.</li>
      </ul>

      <h2>5. Cancelamento e reembolso</h2>
      <p>O dono da oficina cancela a qualquer momento pela tela <strong>Assinatura</strong>, sem multa. O acesso continua até o fim do período já pago e não há nova cobrança. Se o cancelamento for pedido em até {REGRAS.reembolsoDias} dias do primeiro pagamento, devolvemos o valor integral. Detalhes em <a href="/cancelamento">Cancelamento e reembolso</a>.</p>

      <h2>6. Uso aceitável</h2>
      <p>É proibido usar o Serviço para fins ilegais, tentar acessar dados de outros clientes, copiar ou desmontar o software, sobrecarregar os sistemas ou enviar mensagens sem base legal.</p>

      <h2>7. Dados e LGPD</h2>
      <p>O Cliente é controlador dos dados dos seus próprios clientes e responde pela base legal para usá-los (inclusive consentimento para marketing e respeito a pedidos de descadastro). O {E.produto} é operador desses dados e os trata conforme as instruções do Cliente, estes Termos e a Política de Privacidade.</p>

      <h2>8. Relatórios financeiros e fiscais</h2>
      <p>Os relatórios do Serviço são gerenciais: não substituem a contabilidade, a escrituração fiscal nem a folha de pagamento. Confira com o seu contador.</p>

      <h2>9. Disponibilidade e suporte</h2>
      <p>Trabalhamos para manter o Serviço no ar e avisamos manutenções programadas quando possível. Suporte pelo e-mail {E.emailContato}.</p>

      <h2>10. Propriedade intelectual</h2>
      <p>O software é do {E.produto}; os dados são do Cliente. Durante a assinatura, o Cliente tem uma licença de uso limitada e intransferível.</p>

      <h2>11. Responsabilidade</h2>
      <p>[Limitação de responsabilidade: redação a cargo do advogado.]</p>

      <h2>12. Fim do contrato e seus dados</h2>
      <p>Depois do fim da assinatura, o Cliente pode exportar os seus dados por {REGRAS.exportarDadosDias} dias. Depois disso, os dados são apagados ou anonimizados, exceto o que a lei manda guardar.</p>

      <h2>13. Mudanças nestes Termos</h2>
      <p>Mudanças relevantes são avisadas com {REGRAS.avisoMudancaDias} dias de antecedência e pedem um novo aceite na próxima entrada.</p>

      <h2>14. Lei e foro</h2>
      <p>Vale a lei brasileira. Fica eleito o foro de {E.foro}, ressalvado o direito do consumidor de usar o foro do seu domicílio.</p>
    </Pagina>
  );
}

function Cookies() {
  return (
    <Pagina titulo="Política de Cookies">
      <p>Cookies são pequenos arquivos que o site guarda no seu navegador. O {E.produto} usa <strong>apenas cookies estritamente necessários</strong> para manter você conectado com segurança. Eles não podem ser desligados sem impedir o login e, por isso, dispensam consentimento.</p>
      <div className="tabela"><table>
        <thead><tr><th scope="col">Cookie</th><th scope="col">Para que serve</th><th scope="col">Duração</th></tr></thead>
        <tbody>
          <tr><td><code>af_session</code></td><td>Mantém a equipe da oficina conectada</td><td>Até 12 horas (sai após 1 hora parado)</td></tr>
          <tr><td><code>af_psession</code></td><td>Mantém a administração da plataforma conectada</td><td>Até 8 horas</td></tr>
          <tr><td><code>af_portal</code></td><td>Mantém o cliente da oficina no portal de acompanhamento da OS</td><td>Até 4 horas</td></tr>
        </tbody></table></div>
      <p>Em produção os nomes começam com <code>__Host-</code>. Todos são protegidos (HttpOnly, Secure e SameSite=Lax): não podem ser lidos por scripts nem enviados a outros sites.</p>
      <p>Nos formulários públicos dos sites das oficinas, a verificação antirrobô Cloudflare Turnstile pode ser carregada para evitar abuso. Não é usada para publicidade.</p>
      <p><strong>Não usamos</strong> cookies de publicidade, analytics, Meta Pixel ou similares. Por isso não há banner de consentimento. Se um dia passarmos a usar algum, ele só será ativado depois do seu consentimento, e esta página será atualizada.</p>
      <p>Você pode apagar cookies nas configurações do navegador; ao fazer isso, precisará entrar de novo.</p>
    </Pagina>
  );
}

function Cancelamento() {
  return (
    <Pagina titulo="Cancelamento e reembolso">
      <h2>Como cancelo a assinatura?</h2>
      <p>Entre no {E.produto} como dono da oficina, abra <strong>Assinatura</strong> e toque em <strong>Cancelar assinatura</strong>. Não precisa ligar nem mandar e-mail. Se preferir, escreva para {E.emailContato}.</p>

      <h2>Pago multa?</h2>
      <p>Não. Não há fidelidade nem multa.</p>

      <h2>O que acontece depois de cancelar?</h2>
      <p>O acesso continua até o fim do período já pago e nenhuma nova fatura é gerada. Até lá, você pode desfazer o cancelamento na mesma tela.</p>

      <h2>Tenho direito a reembolso?</h2>
      <p>Sim, integral, se pedir o cancelamento em até {REGRAS.reembolsoDias} dias do primeiro pagamento. Peça pelo e-mail {E.emailContato} informando o identificador da oficina; o valor volta pelo mesmo meio de pagamento. Fora desse prazo, não há devolução proporcional, mas o acesso segue até o fim do período pago.</p>

      <h2>E se a cobrança vier errada?</h2>
      <p>Cobranças em duplicidade ou indevidas são devolvidas por inteiro. Fale com {E.emailContato}.</p>

      <h2>O que acontece com os meus dados?</h2>
      <p>Você pode exportá-los por {REGRAS.exportarDadosDias} dias após o fim da assinatura. Depois, eles são apagados ou anonimizados, exceto o que a lei manda guardar. Veja a <a href="/privacidade">Política de Privacidade</a>.</p>

      <h2>Quanto custa renovar?</h2>
      <p>O valor e a data da próxima renovação aparecem na tela <strong>Assinatura</strong>. A renovação é automática, pelo preço vigente do plano; mudanças de preço são avisadas com {REGRAS.avisoMudancaDias} dias de antecedência.</p>
    </Pagina>
  );
}

export function Legal({ pagina }: { pagina: PaginaLegal }) {
  if (pagina === "termos") return <Termos />;
  if (pagina === "cookies") return <Cookies />;
  if (pagina === "cancelamento") return <Cancelamento />;
  return <Privacidade />;
}
