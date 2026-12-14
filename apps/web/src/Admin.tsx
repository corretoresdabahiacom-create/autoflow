import { type FormEvent, useEffect, useRef, useState } from "react";
import { ApiError, api, errText } from "./api";
import { Rodape } from "./Rodape";

type Me = { email: string; mfaEnabled: boolean; mfaVerified: boolean; mfaRecent: boolean };
type Step = "loading" | "login" | "enroll" | "verify" | "panel";
type Tenant = { id: string; name: string; slug: string; status: string; subscription_status: string | null; plan: string | null };
type Plan = { code: string; name: string };
type Invite = { slug: string; name: string; emailSent: boolean; ownerEmail: string; token?: string; hours?: number };

/** "Oficina do João" → "oficina-do-joao" (padrão do identificador: 3–40, a–z, 0–9 e hífen). */
const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");

const copy = (text: string) => navigator.clipboard?.writeText(text).catch(() => undefined);

/** Campo do código de 6 dígitos do aplicativo autenticador. */
function CodeForm({ label, button, onSubmit }: { label: string; button: string; onSubmit: (code: string) => Promise<void> }) {
  const [code, setCode] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { await onSubmit(code); setCode(""); } catch (x) { setErr(errText(x)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit}>
      <label>{label}<input required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} /></label>
      {err && <p className="error" role="alert">{err}</p>}
      <button disabled={busy || code.length !== 6}>{busy ? "Verificando…" : button}</button>
    </form>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { await api("POST", "/platform/auth/login", f); onDone(); } catch (x) { setErr(errText(x)); } finally { setBusy(false); }
  };
  return (
    <main><h1>Administração da plataforma</h1>
      <form className="card" onSubmit={submit}>
        <label>E-mail<input required type="email" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Senha<input required type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {err && <p className="error" role="alert">{err}</p>}
        <button disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
      </form></main>
  );
}

/** Primeiro acesso: cadastra o aplicativo autenticador (Google Authenticator, Microsoft Authenticator, Authy…). */
function Enroll({ email, onDone }: { email: string; onDone: () => void }) {
  const [data, setData] = useState<{ secret: string; qrSvg: string } | null>(null); const [err, setErr] = useState("");
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return; started.current = true; // cada chamada gera uma chave nova: não repetir
    api("POST", "/platform/auth/mfa/enroll").then(setData).catch((x) => setErr(errText(x)));
  }, []);
  return (
    <main><h1>Ative a verificação em duas etapas</h1>
      <section className="card">
        <p>No celular, abra um aplicativo autenticador (Google Authenticator, Microsoft Authenticator ou Authy), adicione uma conta e leia o QR code abaixo. Se não conseguir ler, escolha "inserir chave" e digite a chave mostrada.</p>
        {err && <p className="error" role="alert">{err}</p>}
        {!data && !err && <p role="status" className="muted">Gerando a chave…</p>}
        {data && (<>
          <img alt={`QR code do autenticador para ${email}`} width={200} height={200} src={`data:image/svg+xml;utf8,${encodeURIComponent(data.qrSvg)}`} />
          <p className="muted">Chave (tipo: baseada em tempo):</p>
          <p><code>{data.secret.match(/.{1,4}/g)?.join(" ")}</code> <button type="button" className="secondary" onClick={() => copy(data.secret)}>Copiar chave</button></p>
          <CodeForm label="Digite o código de 6 dígitos que o aplicativo mostra" button="Ativar e entrar" onSubmit={async (code) => { await api("POST", "/platform/auth/mfa/confirm", { code }); onDone(); }} />
        </>)}
      </section></main>
  );
}

function Verify({ onDone }: { onDone: () => void }) {
  return (
    <main><h1>Código do autenticador</h1>
      <section className="card">
        <CodeForm label="Código de 6 dígitos" button="Entrar" onSubmit={async (code) => { await api("POST", "/platform/auth/mfa/verify", { code }); onDone(); }} />
      </section></main>
  );
}

/** Convite do dono: link para repassar (enquanto não houver provedor de e-mail configurado). */
function InviteCard({ inv, onClose }: { inv: Invite; onClose: () => void }) {
  const link = inv.token ? `${location.origin}/convite?token=${inv.token}` : "";
  const msg = `Olá! Seu acesso ao AutoFlow está pronto.\nIdentificador da oficina: ${inv.slug}\nCrie sua senha neste link (vale ${inv.hours ?? 72} horas):\n${link}`;
  return (
    <section className="card" aria-live="polite">
      <h2>Convite de {inv.name}</h2>
      {inv.emailSent ? <p>Convite enviado por e-mail para {inv.ownerEmail}.</p> : (<>
        <p>O e-mail ainda não está configurado, então envie o link abaixo ao dono ({inv.ownerEmail}). <strong>Ele aparece só agora</strong>: quem tiver o link define a senha do dono, então envie só para ele. Se perder, gere um novo convite na lista.</p>
        <label>Link do convite<input readOnly value={link} onFocus={(e) => e.currentTarget.select()} /></label>
        <p className="muted">Identificador da oficina (o dono usa no login): <strong>{inv.slug}</strong></p>
        <div className="row">
          <button type="button" onClick={() => copy(msg)}>Copiar mensagem completa</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">Abrir no WhatsApp</a>
          <button type="button" className="secondary" onClick={() => copy(link)}>Copiar só o link</button>
        </div>
      </>)}
      <button type="button" className="secondary" onClick={onClose}>Fechar</button>
    </section>
  );
}

function Panel({ onExpired }: { onExpired: () => void }) {
  const [tenants, setTenants] = useState<Tenant[] | null>(null); const [plans, setPlans] = useState<Plan[]>([]);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [invite, setInvite] = useState<Invite | null>(null);
  const [f, setF] = useState({ name: "", slug: "", planCode: "", ownerEmail: "" }); const [slugEdited, setSlugEdited] = useState(false);
  const [pending, setPending] = useState<null | (() => Promise<void>)>(null);

  const load = async () => {
    try { setTenants((await api("GET", "/platform/tenants")).tenants); } catch (x) { if (x instanceof ApiError && (x.status === 401 || x.status === 403)) onExpired(); else setErr(errText(x)); }
  };
  useEffect(() => {
    load();
    api("GET", "/platform/plans").then((d) => { setPlans(d.plans); setF((p) => ({ ...p, planCode: p.planCode || d.plans[0]?.code || "" })); }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Ações sensíveis exigem código recente: se o servidor pedir, mostra o campo e repete a ação. */
  const guarded = async (action: () => Promise<void>) => {
    setBusy(true); setErr("");
    try { await action(); } catch (x) {
      if (x instanceof ApiError && x.code === "mfa_recent_required") setPending(() => action);
      else if (x instanceof ApiError && x.status === 401) onExpired();
      else setErr(errText(x));
    } finally { setBusy(false); }
  };

  const createTenant = (e: FormEvent) => {
    e.preventDefault();
    const body = { name: f.name.trim(), slug: f.slug, planCode: f.planCode, ownerEmail: f.ownerEmail.trim() };
    guarded(async () => {
      const r = await api("POST", "/platform/tenants", body);
      setInvite({ slug: body.slug, name: body.name, emailSent: r.emailSent, ownerEmail: body.ownerEmail, token: r.inviteToken, hours: r.inviteExpiresHours });
      setF({ name: "", slug: "", planCode: f.planCode, ownerEmail: "" }); setSlugEdited(false);
      await load();
    });
  };
  const reinvite = (t: Tenant) => guarded(async () => {
    const r = await api("POST", `/platform/tenants/${t.id}/owner-invite`);
    setInvite({ slug: t.slug, name: t.name, emailSent: r.emailSent, ownerEmail: r.ownerEmail, token: r.inviteToken, hours: r.inviteExpiresHours });
  });

  return (
    <main>
      <h1>Oficinas</h1>
      {err && <p className="error" role="alert">{err}</p>}
      {pending && (
        <section className="card"><p>Por segurança, confirme o código do autenticador para continuar.</p>
          <CodeForm label="Código de 6 dígitos" button="Confirmar" onSubmit={async (code) => {
            await api("POST", "/platform/auth/mfa/verify", { code });
            const again = pending; setPending(null); await guarded(again);
          }} />
        </section>)}
      {invite && <InviteCard inv={invite} onClose={() => setInvite(null)} />}

      <form className="card" onSubmit={createTenant}>
        <h2>Nova oficina</h2>
        <label>Nome da oficina<input required minLength={2} maxLength={120} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value, slug: slugEdited ? f.slug : slugify(e.target.value) })} /></label>
        <label>Identificador (usado no login e no endereço)<input required minLength={3} maxLength={40} pattern="[a-z0-9][a-z0-9\-]{1,38}[a-z0-9]" title="3 a 40 caracteres: letras minúsculas, números e hífen" autoCapitalize="none" value={f.slug} onChange={(e) => { setSlugEdited(true); setF({ ...f, slug: e.target.value.toLowerCase() }); }} /></label>
        <label>Plano<select required value={f.planCode} onChange={(e) => setF({ ...f, planCode: e.target.value })}>{plans.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select></label>
        <label>E-mail do dono<input required type="email" value={f.ownerEmail} onChange={(e) => setF({ ...f, ownerEmail: e.target.value })} /></label>
        <button disabled={busy || !f.planCode}>{busy ? "Criando…" : "Criar oficina e gerar convite"}</button>
      </form>

      <section className="card"><h2>Oficinas cadastradas</h2>
        {!tenants && !err && <p role="status" className="muted">Carregando…</p>}
        {tenants?.length === 0 && <p className="muted">Nenhuma oficina ainda.</p>}
        <ul className="list">{tenants?.map((t) => (
          <li key={t.id}><div className="row">
            <span><strong>{t.name}</strong> <span className="muted">· {t.slug} · plano {t.plan ?? "—"} · {t.status}</span></span>
            <button type="button" className="secondary" disabled={busy} onClick={() => reinvite(t)}>Novo convite do dono</button>
          </div></li>))}</ul>
      </section>
    </main>
  );
}

export function Admin() {
  const [step, setStep] = useState<Step>("loading"); const [me, setMe] = useState<Me | null>(null);
  const refresh = async () => {
    try {
      const m = await api<Me>("GET", "/platform/auth/me"); setMe(m);
      setStep(!m.mfaEnabled ? "enroll" : !m.mfaVerified ? "verify" : "panel");
    } catch { setMe(null); setStep("login"); }
  };
  useEffect(() => { refresh(); }, []);
  const logout = async () => { await api("POST", "/platform/auth/logout").catch(() => undefined); setMe(null); setStep("login"); };
  return (<>
    <header><strong>AutoFlow · Administração</strong>{step !== "login" && step !== "loading" && <button className="secondary" onClick={logout}>Sair</button>}</header>
    {step === "loading" && <main><p role="status" className="muted">Carregando…</p></main>}
    {step === "login" && <Login onDone={refresh} />}
    {step === "enroll" && me && <Enroll email={me.email} onDone={refresh} />}
    {step === "verify" && <Verify onDone={refresh} />}
    {step === "panel" && <Panel onExpired={refresh} />}
    <Rodape />
  </>);
}
