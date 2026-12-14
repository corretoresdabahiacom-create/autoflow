import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { UnconfiguredEmailProvider } from "../src/email";
import { Client, type Harness, PW, freshCode, makeHarness, seedPlatformUser, TERMS } from "./harness";

let h: Harness; // e-mail enviado (MemoryEmailProvider)
let hNoMail: Harness; // sem provedor de e-mail configurado (situação do staging)
beforeAll(() => {
  h = makeHarness();
  hNoMail = makeHarness({ emailProvider: new UnconfiguredEmailProvider() });
});
afterAll(async () => {
  await h.db.close();
  await hNoMail.db.close();
});

async function platformLogin(hh: Harness, ip: string) {
  const u = await seedPlatformUser(hh);
  const c = new Client(hh, ip);
  expect((await c.post("/platform/auth/login", { email: u.email, password: PW })).status).toBe(200);
  return { u, c };
}
const slugOf = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

describe("Admin: sessão e convite visível", () => {
  it("/platform/auth/me informa o passo da tela (login → código → painel)", async () => {
    expect((await new Client(h, "10.20.0.1").get("/platform/auth/me")).status).toBe(401);
    const { u, c } = await platformLogin(h, "10.20.0.2");
    const before = await c.get("/platform/auth/me");
    expect(before.json).toMatchObject({ email: u.email, mfaEnabled: true, mfaVerified: false, mfaRecent: false });
    expect((await c.post("/platform/auth/mfa/verify", { code: await freshCode("platform_users", u.id, u.secret) })).status).toBe(200);
    expect((await c.get("/platform/auth/me")).json).toMatchObject({ mfaVerified: true, mfaRecent: true });
  });

  it("e-mail enviado: a resposta NÃO traz o token do convite", async () => {
    const { u, c } = await platformLogin(h, "10.20.1.1");
    await c.post("/platform/auth/mfa/verify", { code: await freshCode("platform_users", u.id, u.secret) });
    const slug = slugOf("mail");
    const r = await c.post("/platform/tenants", { name: "Com Email", slug, planCode: "ESSENCIAL", ownerEmail: `${slug}@example.test` });
    expect(r.status).toBe(201);
    expect(r.json.emailSent).toBe(true);
    expect(r.json.inviteToken).toBeUndefined();
  });

  it("sem provedor de e-mail: devolve o token ao Super Admin e o dono ativa a conta e descobre o slug", async () => {
    const { u, c } = await platformLogin(hNoMail, "10.20.2.1");
    await c.post("/platform/auth/mfa/verify", { code: await freshCode("platform_users", u.id, u.secret) });
    const slug = slugOf("nomail");
    const r = await c.post("/platform/tenants", { name: "Sem Email", slug, planCode: "PROFISSIONAL", ownerEmail: `${slug}@example.test` });
    expect(r.status).toBe(201);
    expect(r.json.emailSent).toBe(false);
    expect(typeof r.json.inviteToken).toBe("string");
    expect(r.json.inviteExpiresHours).toBe(72);

    const owner = new Client(hNoMail, "10.20.2.2");
    const weak = await owner.post("/auth/invite/accept", { token: r.json.inviteToken, password: "curta", ...TERMS });
    expect(weak.status).toBe(422);
    const ok = await owner.post("/auth/invite/accept", { token: r.json.inviteToken, password: "Outra-Senha-456!", ...TERMS });
    expect(ok.status).toBe(200);
    expect(ok.json.tenantSlug).toBe(slug);
    expect((await owner.post("/auth/login", { email: `${slug}@example.test`, password: "Outra-Senha-456!", tenantSlug: slug })).status).toBe(200);
  });
});

describe("Admin: novo convite para o dono", () => {
  it("invalida o convite anterior, funciona uma vez e some depois que o dono ativa", async () => {
    const { u, c } = await platformLogin(hNoMail, "10.20.3.1");
    await c.post("/platform/auth/mfa/verify", { code: await freshCode("platform_users", u.id, u.secret) });
    const slug = slugOf("reinv");
    const first = await c.post("/platform/tenants", { name: "Reconvite", slug, planCode: "ESSENCIAL", ownerEmail: `${slug}@example.test` });
    const id = first.json.tenantId as string;

    const again = await c.post(`/platform/tenants/${id}/owner-invite`);
    expect(again.status).toBe(200);
    expect(again.json.emailSent).toBe(false);
    expect(again.json.ownerEmail).toBe(`${slug}@example.test`);
    expect(again.json.inviteToken).not.toBe(first.json.inviteToken);

    const third = await c.post(`/platform/tenants/${id}/owner-invite`); // pode pedir mais de uma vez
    expect(third.status).toBe(200);
    const owner = new Client(hNoMail, "10.20.3.2");
    expect((await owner.post("/auth/invite/accept", { token: first.json.inviteToken, password: "Outra-Senha-456!", ...TERMS })).status).toBe(400);
    expect((await owner.post("/auth/invite/accept", { token: again.json.inviteToken, password: "Outra-Senha-456!", ...TERMS })).status).toBe(400);
    expect((await owner.post("/auth/invite/accept", { token: third.json.inviteToken, password: "Outra-Senha-456!", ...TERMS })).status).toBe(200);
    expect((await c.post(`/platform/tenants/${id}/owner-invite`)).json.error).toBe("owner_already_active");
  });

  it("exige MFA recente e Super Admin", async () => {
    const { c } = await platformLogin(hNoMail, "10.20.4.1"); // sem verificar o código
    expect((await c.post(`/platform/tenants/${crypto.randomUUID()}/owner-invite`)).json.error).toBe("mfa_required");
    expect((await new Client(hNoMail, "10.20.4.2").post(`/platform/tenants/${crypto.randomUUID()}/owner-invite`)).status).toBe(401);
  });
});
