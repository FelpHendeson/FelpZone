// Esquema do banco. Cada item é um comando SQL inteiro (sem dividir por ";"),
// porque os gatilhos têm corpo com vários comandos.
// Ao mudar o esquema, acrescente comandos no fim e aumente SCHEMA_VERSION.

export const SCHEMA_VERSION = 1;

export const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,

  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS passkeys (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    public_key TEXT NOT NULL,
    counter BIGINT NOT NULL DEFAULT 0,
    transports TEXT,
    device_label TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_used_at TIMESTAMPTZ
  )`,

  `CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    invite_code TEXT NOT NULL UNIQUE,
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,

  `CREATE TABLE IF NOT EXISTS memberships (
    group_id TEXT NOT NULL REFERENCES groups(id),
    user_id TEXT NOT NULL REFERENCES users(id),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (group_id, user_id)
  )`,

  `CREATE TABLE IF NOT EXISTS debts (
    id TEXT PRIMARY KEY,
    group_id TEXT NOT NULL REFERENCES groups(id),
    debtor_id TEXT NOT NULL REFERENCES users(id),
    creditor_id TEXT NOT NULL REFERENCES users(id),
    created_by TEXT NOT NULL REFERENCES users(id),
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    amount_cents INTEGER,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    status TEXT NOT NULL DEFAULT 'aberta',
    closed_at TIMESTAMPTZ,
    closed_by TEXT REFERENCES users(id),
    payment_mode TEXT,
    payment_note TEXT,
    cancel_reason TEXT,
    CHECK (debtor_id <> creditor_id),
    CHECK (status IN ('aberta', 'paga', 'cancelada')),
    CHECK (amount_cents IS NULL OR amount_cents > 0),
    CHECK (payment_mode IS NULL OR payment_mode IN ('conforme', 'troca')),
    CHECK (status <> 'paga' OR (payment_mode IS NOT NULL AND closed_at IS NOT NULL)),
    CHECK (payment_mode <> 'troca' OR length(trim(coalesce(payment_note, ''))) > 0),
    CHECK (status <> 'cancelada' OR length(trim(coalesce(cancel_reason, ''))) > 0)
  )`,

  `CREATE INDEX IF NOT EXISTS debts_group_idx ON debts (group_id, created_at DESC)`,

  `CREATE TABLE IF NOT EXISTS debt_events (
    id TEXT PRIMARY KEY,
    debt_id TEXT NOT NULL REFERENCES debts(id),
    actor_id TEXT NOT NULL REFERENCES users(id),
    kind TEXT NOT NULL,
    detail TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,

  // Dívidas nunca são apagadas, e o histórico também não.
  `CREATE OR REPLACE FUNCTION vmd_block_delete() RETURNS trigger AS $$
  BEGIN
    RAISE EXCEPTION 'Registros de dívida não podem ser apagados';
  END;
  $$ LANGUAGE plpgsql`,

  `DROP TRIGGER IF EXISTS debts_no_delete ON debts`,
  `CREATE TRIGGER debts_no_delete BEFORE DELETE ON debts
    FOR EACH ROW EXECUTE FUNCTION vmd_block_delete()`,

  `DROP TRIGGER IF EXISTS debt_events_no_delete ON debt_events`,
  `CREATE TRIGGER debt_events_no_delete BEFORE DELETE ON debt_events
    FOR EACH ROW EXECUTE FUNCTION vmd_block_delete()`,

  `CREATE OR REPLACE FUNCTION vmd_block_event_update() RETURNS trigger AS $$
  BEGIN
    RAISE EXCEPTION 'O histórico de uma dívida não pode ser alterado';
  END;
  $$ LANGUAGE plpgsql`,

  `DROP TRIGGER IF EXISTS debt_events_no_update ON debt_events`,
  `CREATE TRIGGER debt_events_no_update BEFORE UPDATE ON debt_events
    FOR EACH ROW EXECUTE FUNCTION vmd_block_event_update()`,

  // Uma dívida só muda uma vez: de "aberta" para "paga" ou "cancelada",
  // e o que foi combinado (quem, o quê, quando) nunca muda.
  `CREATE OR REPLACE FUNCTION vmd_guard_debt_update() RETURNS trigger AS $$
  BEGIN
    IF OLD.status <> 'aberta' THEN
      RAISE EXCEPTION 'Esta dívida já foi encerrada';
    END IF;
    IF NEW.group_id <> OLD.group_id OR NEW.debtor_id <> OLD.debtor_id
       OR NEW.creditor_id <> OLD.creditor_id OR NEW.created_by <> OLD.created_by
       OR NEW.category <> OLD.category OR NEW.title <> OLD.title
       OR NEW.amount_cents IS DISTINCT FROM OLD.amount_cents
       OR NEW.notes IS DISTINCT FROM OLD.notes
       OR NEW.created_at <> OLD.created_at THEN
      RAISE EXCEPTION 'O que foi combinado numa dívida não pode ser alterado';
    END IF;
    IF NEW.status = 'aberta' THEN
      RAISE EXCEPTION 'Uma dívida aberta só pode ser paga ou cancelada';
    END IF;
    IF NEW.closed_by IS DISTINCT FROM OLD.creditor_id THEN
      RAISE EXCEPTION 'Só quem tem a receber pode encerrar a dívida';
    END IF;
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql`,

  `DROP TRIGGER IF EXISTS debts_guard_update ON debts`,
  `CREATE TRIGGER debts_guard_update BEFORE UPDATE ON debts
    FOR EACH ROW EXECUTE FUNCTION vmd_guard_debt_update()`,
];
