import { createHash, randomBytes } from "node:crypto";
import type { AuthUser, UserRole, UserStatus } from "../domain/auth.js";
import * as repository from "../repositories/authRepository.js";
import { hashPassword, verifyPassword } from "../utils/authPassword.js";
import {
  AuthError,
  validateLogin,
  validateRegistration,
  validateUserDecision,
} from "../utils/authValidation.js";

// Duracao padrao da sessao e da opcao "manter conectado".
const SHORT_SESSION_SECONDS = 12 * 60 * 60;
const LONG_SESSION_SECONDS = 30 * 24 * 60 * 60;

// Um hash ficticio permite executar scrypt tambem quando a identificacao nao existe,
// reduzindo a diferenca de tempo entre usuario inexistente e senha incorreta.
const dummyHashPromise = hashPassword("not-a-real-user-password");

// O banco armazena somente este resumo do token, nunca o token utilizavel.
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Retira campos internos e sensiveis antes de enviar os dados ao cliente.
function publicUser(user: AuthUser) {
  return {
    id: user.id,
    nome: user.nome,
    unidade: user.unidade,
    identificacao: user.identificacao,
    perfil: user.perfil,
    status: user.status,
  };
}

// Registra o usuario como pendente; o perfil informado pelo cliente e ignorado.
export async function register(body: unknown) {
  const input = validateRegistration(body);
  const senhaHash = await hashPassword(input.senha);

  try {
    const user = await repository.createPendingUser({
      nome: input.nome,
      unidade: input.unidade,
      identificacao: input.identificacao,
      senhaHash,
    });
    return publicUser(user);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AuthError(
        "Já existe um cadastro com essa identificação nesta unidade.",
        409,
        "CADASTRO_DUPLICADO",
      );
    }
    throw error;
  }
}

// Verifica credenciais e estado da conta antes de criar uma sessao autenticada.
export async function login(body: unknown) {
  const input = validateLogin(body);
  const user = await repository.findUserForLogin(
    input.unidade,
    input.identificacao,
  );
  // Mantem um custo de verificacao semelhante para identificacoes inexistentes.
  const storedHash = user?.senhaHash ?? await dummyHashPromise;
  const passwordMatches = await verifyPassword(input.senha, storedHash);

  if (!user || !passwordMatches) {
    throw new AuthError(
      "Unidade, identificação ou senha inválida.",
      401,
      "CREDENCIAIS_INVALIDAS",
    );
  }
  if (user.status === "PENDENTE") {
    throw new AuthError(
      "Seu cadastro aguarda aprovação administrativa.",
      403,
      "CADASTRO_PENDENTE",
    );
  }
  if (user.status !== "ATIVO") {
    throw new AuthError(
      "Este cadastro não está ativo. Entre em contato com o administrador.",
      403,
      "CADASTRO_INATIVO",
    );
  }

  const token = randomBytes(32).toString("base64url");
  // O cliente recebe o token original uma vez; somente seu hash vai para o banco.
  const durationSeconds = input.manterConectado
    ? LONG_SESSION_SECONDS
    : SHORT_SESSION_SECONDS;
  await repository.createSession(user.id, hashToken(token), durationSeconds);

  return { usuario: publicUser(user), token, expiresIn: durationSeconds };
}

// Logout e revogacao: depois desta chamada, o token nao encontra mais uma sessao ativa.
export async function logout(token: string): Promise<void> {
  await repository.revokeSession(hashToken(token));
}

// Funcao compartilhada para transformar token valido em usuario autenticado.
export async function authenticate(token: string): Promise<AuthUser | undefined> {
  return repository.findActiveSession(hashToken(token));
}

// Delega ao repositorio a listagem limitada dos cadastros que aguardam aprovacao.
export async function listPending() {
  return repository.listPendingUsers();
}

// Valida a decisao e permite somente que uma conta pendente seja aprovada ou rejeitada.
export async function decideUser(userId: string, body: unknown) {
  if (!/^\d+$/.test(userId) || BigInt(userId) < 1n) {
    throw new AuthError("Identificador de usuário inválido.", 400, "ID_INVALIDO");
  }

  const decision = validateUserDecision(body);
  // Perfil de administrador nunca e concedido por este endpoint.
  const status: Extract<UserStatus, "ATIVO" | "REJEITADO"> =
    decision.decisao === "APROVAR" ? "ATIVO" : "REJEITADO";
  const profile: Extract<UserRole, "FARMACEUTICO" | "MEDICO"> =
    decision.decisao === "APROVAR" ? decision.perfil : "FARMACEUTICO";
  const user = await repository.decidePendingUser(userId, status, profile);

  if (!user) {
    throw new AuthError(
      "Cadastro pendente não encontrado.",
      404,
      "CADASTRO_NAO_ENCONTRADO",
    );
  }
  return publicUser(user);
}
