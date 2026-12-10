import { type FormEvent, useState } from "react";
import { api, errText } from "./api";

// O token vem na URL (?token=…). Lê uma vez e tira da barra de endereço (histórico, capturas de tela).
let initialToken = "";
if (typeof location !== "undefined" && location.pathname.startsWith("/convite")) {
  initialToken = new URLSearchParams(location.search).get("token") ?? "";
  if (initialToken) history.replaceState(null, "", "/convite");
}

/** Página do dono da oficina: define a senha a partir do link do convite. */
export function Convite() {
  const [f, setF] = useState({ password: "", confirm: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [done, setDone] = useState<{ slug: string | null } | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr("");
    if (f.password !== f.confirm) { setErr("As senhas não são iguais."); return; }
    setBusy(true);
    try { const r = await api("POST", "/auth/invite/accept", { token: initialToken, password: f.password }); setDone({ slug: r.tenantSlug ?? null }); }
    catch (x) { setErr(errText(x)); } finally { setBusy(false); }
  };
  return (<>
    <header><strong>AutoFlow</strong></header>
    <main>
      {!initialToken && !done && (<><h1>Convite</h1><p className="error" role="alert">Link incompleto. Peça um novo convite a quem administra a plataforma.</p></>)}
      {done && (
        <section className="card" aria-live="polite"><h1>Senha criada</h1>
          <p>Seu acesso está ativo. Para entrar, use o seu e-mail, a senha que você acabou de criar{done.slug ? <> e o identificador da oficina: <strong>{done.slug}</strong></> : null}.</p>
          <a href="/">Ir para o login</a></section>)}
      {initialToken && !done && (<>
        <h1>Crie sua senha</h1>
        <form className="card" onSubmit={submit}>
          <p className="muted">Use no mínimo 12 caracteres, misturando letras maiúsculas, minúsculas, números e símbolos. Não use seu e-mail na senha.</p>
          <label>Nova senha<input required type="password" minLength={12} autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
          <label>Repita a senha<input required type="password" minLength={12} autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></label>
          {err && <p className="error" role="alert">{err}</p>}
          <button disabled={busy}>{busy ? "Salvando…" : "Criar senha"}</button>
        </form></>)}
    </main></>);
}
