-- Aceite dos Termos de Uso e da Política de Privacidade (checkbox no convite e na primeira entrada após nova versão).
-- Guarda só a versão aceita e o horário; a prova detalhada (IP com hash, user-agent) fica no audit log (auth.terms_accepted).
alter table users add column terms_version text;
alter table users add column terms_accepted_at timestamptz;
