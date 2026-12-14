import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GRACE_DAYS, INVOICE_LEAD_DAYS, TERMS_VERSION } from "@autoflow/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client, type Harness, type SeededTenant, TERMS, loginOwner, makeHarness, ownerSql, seedTenant } from "./harness";

let h: Harness;
let T: SeededTenant;
beforeAll(async () => {
  h = makeHarness();
  T = await seedTenant(h);
});
afterAll(async () => h.db.close());

describe("Aceite dos Termos de Uso e da Política de Privacidade", () => {
  it("convite: sem o checkbox não cria a senha; versão antiga pede para recarregar; aceite fica registrado", async () => {
    const owner = await loginOwner(h, T, "10.30.0.1");
    const email = `aceite-${T.slug}@example.test`;
    const inv = await owner.post("/members/invite", { email, roleKey: "manager", allUnits: true });
    expect(inv.status).toBe(201);
    const c = new Client(h, "10.30.0.2");
    expect((await c.post("/auth/invite/accept", { token: inv.json.devToken, password: "Outra-Senha-456!" })).status).toBe(422);
    expect((await c.post("/auth/invite/accept", { token: inv.json.devToken, password: "Outra-Senha-456!", acceptTerms: false, termsVersion: TERMS_VERSION })).status).toBe(422);
    const old = await c.post("/auth/invite/accept", { token: inv.json.devToken, password: "Outra-Senha-456!", acceptTerms: true, termsVersion: "2000-01-01" });
    expect(old.status).toBe(409);
    expect(old.json.error).toBe("terms_outdated");
    expect((await c.post("/auth/invite/accept", { token: inv.json.devToken, password: "Outra-Senha-456!", ...TERMS })).status).toBe(200);
    const [u] = await ownerSql<{ id: string; terms_version: string; terms_accepted_at: Date | null }>("select id, terms_version, terms_accepted_at from users where email = $1", [email]);
    expect(u!.terms_version).toBe(TERMS_VERSION);
    expect(u!.terms_accepted_at).not.toBeNull();
    const ev = await ownerSql("select metadata from audit_log where action = 'auth.terms_accepted' and actor_id = $1", [u!.id]);
    expect(ev).toHaveLength(1);
    expect(ev[0].metadata.termsVersion).toBe(TERMS_VERSION);
  });

  it("conta antiga: /auth/me avisa que falta aceitar; aceite pela tela vale para a versão atual", async () => {
    const t = await seedTenant(h);
    const c = await loginOwner(h, t, "10.30.1.1");
    expect((await c.get("/auth/me")).json).toMatchObject({ termsAccepted: false, termsVersion: null, currentTermsVersion: TERMS_VERSION });
    expect((await c.post("/auth/terms/accept", { termsVersion: TERMS_VERSION })).status).toBe(422);
    expect((await c.post("/auth/terms/accept", { acceptTerms: true, termsVersion: "2000-01-01" })).json.error).toBe("terms_outdated");
    expect((await c.post("/auth/terms/accept", TERMS)).status).toBe(200);
    expect((await c.get("/auth/me")).json).toMatchObject({ termsAccepted: true, termsVersion: TERMS_VERSION });
    // Versão nova publicada depois: volta a pedir o aceite.
    await ownerSql("update users set terms_version = '2000-01-01' where id = $1", [t.owners.userId]);
    expect((await c.get("/auth/me")).json.termsAccepted).toBe(false);
  });

  it("aceite exige sessão", async () => {
    expect((await new Client(h, "10.30.2.1").post("/auth/terms/accept", TERMS)).status).toBe(401);
  });

  it("o app web mostra a mesma versão e os mesmos prazos de cobrança que a API usa", () => {
    const src = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../web/src/empresa.ts"), "utf8");
    expect(src.match(/VERSAO_DOS_TERMOS\s*=\s*"([^"]+)"/)?.[1]).toBe(TERMS_VERSION);
    expect(Number(src.match(/faturaAntesDias:\s*(\d+)/)?.[1])).toBe(INVOICE_LEAD_DAYS);
    expect(Number(src.match(/carenciaDias:\s*(\d+)/)?.[1])).toBe(GRACE_DAYS);
  });
});

describe("Assinatura: preço de renovação visível", () => {
  it("/billing traz preço, período e o plano agendado para a renovação", async () => {
    const c = await loginOwner(h, T, "10.30.3.1");
    const sub = (await c.get("/billing")).json.subscription;
    expect(sub).toMatchObject({ plan: "PREMIUM", billing_interval: "month" });
    expect(typeof sub.price_cents).toBe("number");
    expect(sub).toHaveProperty("pending_plan_name");
    expect(sub).toHaveProperty("pending_price_cents");
  });
});
