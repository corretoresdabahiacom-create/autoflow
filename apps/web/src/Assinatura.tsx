import { useEffect, useState } from "react";
import { api, errText } from "./api";
import { REGRAS } from "./empresa";

const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dia = (d: string | null) => (d ? new Date(d.length === 10 ? `${d}T12:00:00` : d).toLocaleDateString("pt-BR") : "—");
const por = (i: string) => (i === "year" ? "ano" : "mês");
const preco = (c: number, i: string) => (c === 0 ? "sem custo" : `${brl(c)} por ${por(i)}`);
const SITUACAO: Record<string, string> = { trial: "Período de teste", active: "Ativa", past_due: "Fatura vencida (em carência)", suspended: "Suspensa por falta de pagamento", cancelled: "Cancelada" };
const FATURA: Record<string, string> = { open: "Em aberto", paid: "Paga", void: "Cancelada" };
const TIPO: Record<string, string> = { renewal: "Renovação", upgrade: "Mudança de plano" };

/** ASSINATURA: plano, preço, data e valor da próxima renovação, cancelamento visível e faturas. Só exibe; não muda preços nem planos. */
export function Assinatura({ onBack }: { onBack: () => void }) {
  const [d, setD] = useState<{ subscription: any; invoices: any[] } | null>(null);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [ok, setOk] = useState("");
  const load = async () => { try { setD(await api("GET", "/billing")); setErr(""); } catch (e) { setErr(errText(e)); } };
  useEffect(() => { load(); }, []);
  const act = async (path: string, msg: string) => {
    setBusy(true); setErr(""); setOk("");
    try { await api("POST", path); setOk(msg); await load(); } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  };
  const s = d?.subscription;
  // Na renovação vale o plano agendado (descida de plano), se houver; senão o atual.
  const renova = s ? (s.pending_plan ? { nome: s.pending_plan_name, c: Number(s.pending_price_cents), i: s.pending_billing_interval } : { nome: s.plan_name, c: Number(s.price_cents), i: s.billing_interval }) : null;
  const fim = s ? (s.status === "trial" ? s.trial_ends_at : s.current_period_end) : null;
  return (
    <main><div className="row"><button className="secondary" onClick={onBack}>← Voltar</button><h1>Assinatura</h1></div>
      {err && <p className="error" role="alert">{err}</p>}
      {ok && <p role="status">{ok}</p>}
      {!d && !err && <p role="status" className="muted">Carregando…</p>}
      {d && !s && <p className="muted">Nenhuma assinatura encontrada.</p>}
      {s && renova && (<>
        <section className="card" aria-labelledby="plano"><h2 id="plano">Plano {s.plan_name}</h2>
          <p>Situação: <strong>{SITUACAO[s.status] ?? s.status}</strong></p>
          <p>Preço atual: <strong>{preco(Number(s.price_cents), s.billing_interval)}</strong></p>
          {s.status === "cancelled" ? null : s.cancel_at_period_end
            ? <p><strong>Cancelamento agendado.</strong> O acesso continua até {dia(fim)} e não haverá nova cobrança.</p>
            : <p className="destaque">{s.status === "trial" ? "O teste termina" : "Próxima renovação"} em <strong>{dia(fim)}</strong>{renova.c > 0 ? <>, com cobrança de <strong>{brl(renova.c)}</strong> por {por(renova.i)}</> : <>, <strong>sem custo</strong></>}{s.pending_plan ? <> no plano {renova.nome}</> : null}. A renovação é automática; a fatura sai {REGRAS.faturaAntesDias} dias antes.</p>}
          {s.status === "past_due" && s.grace_until && <p className="error">Há fatura vencida. O acesso será suspenso em {dia(s.grace_until)} se não for paga.</p>}
        </section>

        {s.status !== "cancelled" && <section className="card" aria-labelledby="cancelar"><h2 id="cancelar">Cancelar assinatura</h2>
          {s.cancel_at_period_end
            ? (<><p>Mudou de ideia? Você pode manter a assinatura até {dia(fim)}.</p>
              <button disabled={busy} onClick={() => act("/billing/resume", "Cancelamento desfeito. A assinatura segue ativa.")}>Manter assinatura</button></>)
            : (<><p>Sem multa e sem fidelidade. O acesso continua até o fim do período pago ({dia(fim)}) e não haverá nova cobrança. Depois, você pode exportar seus dados por {REGRAS.exportarDadosDias} dias.</p>
              <p className="muted">Cancelou em até {REGRAS.reembolsoDias} dias do primeiro pagamento? Você tem reembolso integral. Veja <a href="/cancelamento" target="_blank" rel="noopener">Cancelamento e reembolso</a>.</p>
              <button className="perigo" disabled={busy} onClick={() => { if (confirm(`Cancelar a assinatura? O acesso continua até ${dia(fim)}.`)) act("/billing/cancel", "Cancelamento agendado para o fim do período."); }}>Cancelar assinatura</button></>)}
        </section>}

        <section className="card" aria-labelledby="faturas"><h2 id="faturas">Faturas</h2>
          {d.invoices.length === 0 ? <p className="muted">Nenhuma fatura ainda.</p> :
            <div className="tabela"><table><thead><tr><th scope="col">Tipo</th><th scope="col">Período</th><th scope="col">Valor</th><th scope="col">Vencimento</th><th scope="col">Situação</th></tr></thead>
              <tbody>{d.invoices.map((i) => <tr key={i.id}><td>{TIPO[i.kind] ?? i.kind}</td><td>{dia(i.period_start)} a {dia(i.period_end)}</td><td>{brl(Number(i.amount_cents))}</td><td>{dia(i.due_date)}</td><td>{FATURA[i.status] ?? i.status}</td></tr>)}</tbody></table></div>}
        </section>
      </>)}
    </main>
  );
}
