import { EMPRESA } from "./empresa";

/** Rodapé com os dados da empresa (CDC e Decreto 7.962/2013) e os links legais. Dados em empresa.ts. */
export function Rodape() {
  const E = EMPRESA;
  return (
    <footer className="rodape">
      <nav aria-label="Informações legais">
        <a href="/termos">Termos de Uso</a> · <a href="/privacidade">Política de Privacidade</a> · <a href="/cookies">Cookies</a> · <a href="/cancelamento">Cancelamento e reembolso</a>
      </nav>
      <p>{E.produto} · {E.razaoSocial} · CNPJ {E.cnpj}</p>
      <p>{E.endereco} · {E.emailContato} · {E.telefone}</p>
      <p>Encarregado de dados (LGPD): {E.encarregadoNome} · {E.encarregadoEmail}</p>
    </footer>
  );
}
