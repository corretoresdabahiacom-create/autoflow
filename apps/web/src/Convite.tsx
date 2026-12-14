import { type FormEvent, useState } from "react";
import { api, errText } from "./api";
import { VERSAO_DOS_TERMOS } from "./empresa";
import { Rodape } from "./Rodape";

// O token vem na URL (?token=…). Lê uma vez e tira da barra de endereço (histórico, capturas de tela).
let initialToken = "";
if (typeof location !== "undefined" && location.pathname.startsWith("/convite")) {
  initialToken = new URLSearchParams(location.search).get("token") ?? "";
  if (initialToken) history.replaceState(null, "", "/convite");
}

/** Página do dono da oficina: define a senha a partir do link do convite. */
export function Convite() {
  const [f, setF] = useState({ password: "", confirm: "", aceite: false });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [done, setDone] = useState<{ slug: string | null } | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr("");
    if (f.password !== f.confirm) { setErr("As senhas não são iguais."); return; }
    if (!f.aceite) { setErr("Para criar o acesso, marque que leu e aceita os Termos de Uso e a Política de Privacidade."); return; }
    setBusy(true);
    try { const r = await api("POST", "/auth/invite/accept", { token: initialToken, password: f.password, acceptTerms: true, termsVersion: VERSAO_DOS_TERMOS }); setDone({ slug: r.tenantSlug ?? null }); }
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
          <p className="muted">Guardamos seu e-mail, a senha em forma de código irreversível e registros de acesso (data, hora, IP com código irreversível e navegador) para proteger sua conta e cumprir a lei. Não usamos rastreadores de publicidade. Detalhes na <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a>.</p>
          <label className="aceite"><input type="checkbox" required checked={f.aceite} onChange={(e) => setF({ ...f, aceite: e.target.checked })} />
            <span>Li e aceito os <a href="/termos" target="_blank" rel="noopener">Termos de Uso</a> e a <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a>.</span></label>
          {err && <p className="error" role="alert">{err}</p>}
          <button disabled={busy || !f.aceite}>{busy ? "Salvando…" : "Criar senha"}</button>
        </form></>)}
    </main>
    <Rodape /></>);
}
