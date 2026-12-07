import { pool } from "../config/db.js";
import type { AuthUser, UserRole, UserStatus } from "../domain/auth.js";

// O hash so e selecionado internamente para a verificacao do login.
interface UserRow extends AuthUser {
  senhaHash: string;
}

// Campos retornados junto ao hash; nunca usar esta projecao em respostas publicas.
const USER_COLUMNS = `
  id,
  nome,
  unidade,
  identificacao,
  perfil,
  status,
  senha_hash AS "senhaHash"
`;

// Cria sempre uma conta pendente e com perfil basico, sem aceitar privilegios do cliente.
export async function createPendingUser(user: {
  nome: string;
  unidade: string;
  identificacao: string;
  senhaHash: string;
}): Promise<AuthUser> {
  const result = await pool.query<AuthUser>(
    `INSERT INTO contas_autenticacao
       (nome, unidade, identificacao, senha_hash, perfil, status)
     VALUES ($1, $2, $3, $4, 'FARMACEUTICO', 'PENDENTE')
     RETURNING id, nome, unidade, identificacao, perfil, status`,
    [user.nome, user.unidade, user.identificacao, user.senhaHash],
  );
  return result.rows[0];
}

// Procura uma conta pela combinacao unidade/identificacao, ignorando caixa e espacos externos.
export async function findUserForLogin(
  unidade: string,
  identificacao: string,
): Promise<UserRow | undefined> {
  const result = await pool.query<UserRow>(
    `SELECT ${USER_COLUMNS}
     FROM contas_autenticacao
     WHERE lower(btrim(unidade)) = lower(btrim($1))
       AND upper(btrim(identificacao)) = upper(btrim($2))
     LIMIT 1`,
    [unidade, identificacao],
  );
  return result.rows[0];
}

// Persiste apenas o hash do token e sua data de expiracao.
export async function createSession(
  userId: string,
  tokenHash: string,
  durationSeconds: number,
): Promise<void> {
  await pool.query(
    `INSERT INTO sessoes_autenticacao (token_hash, usuario_id, expira_em)
     VALUES ($1, $2, CURRENT_TIMESTAMP + ($3::double precision * INTERVAL '1 second'))`,
    [tokenHash, userId, durationSeconds],
  );
}

// Considera somente sessoes nao expiradas de contas aprovadas.
export async function findActiveSession(
  tokenHash: string,
): Promise<AuthUser | undefined> {
  const result = await pool.query<AuthUser>(
    `SELECT u.id, u.nome, u.unidade, u.identificacao, u.perfil, u.status
     FROM sessoes_autenticacao s
     JOIN contas_autenticacao u ON u.id = s.usuario_id
     WHERE s.token_hash = $1
       AND s.expira_em > CURRENT_TIMESTAMP
       AND u.status = 'ATIVO'`,
    [tokenHash],
  );
  return result.rows[0];
}

// Revogar a sessao apaga o hash; o token apresentado deixa de autenticar imediatamente.
export async function revokeSession(tokenHash: string): Promise<void> {
  await pool.query(
    "DELETE FROM sessoes_autenticacao WHERE token_hash = $1",
    [tokenHash],
  );
}

// Limita a fila para evitar respostas administrativas sem limite de tamanho.
export async function listPendingUsers(): Promise<AuthUser[]> {
  const result = await pool.query<AuthUser>(
    `SELECT id, nome, unidade, identificacao, perfil, status
     FROM contas_autenticacao
     WHERE status = 'PENDENTE'
     ORDER BY id
     LIMIT 100`,
  );
  return result.rows;
}

// Atualiza apenas contas pendentes; uma decisao nao pode ser reaplicada a conta ativa.
export async function decidePendingUser(
  userId: string,
  status: Extract<UserStatus, "ATIVO" | "REJEITADO">,
  role: Extract<UserRole, "FARMACEUTICO" | "MEDICO">,
): Promise<AuthUser | undefined> {
  const result = await pool.query<AuthUser>(
    `UPDATE contas_autenticacao
     SET status = $2, perfil = $3, atualizado_em = CURRENT_TIMESTAMP
     WHERE id = $1 AND status = 'PENDENTE'
     RETURNING id, nome, unidade, identificacao, perfil, status`,
    [userId, status, role],
  );
  return result.rows[0];
}
