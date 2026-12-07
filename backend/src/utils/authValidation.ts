import type { RegistrationInput } from "../domain/auth.js";

// Erro de validacao com status HTTP e codigo que o middleware devolve ao cliente.
export class AuthError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

// Garante que o corpo JSON e um objeto antes de ler seus campos.
function readObject(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new AuthError("O corpo da requisição é inválido.", 400, "CORPO_INVALIDO");
  }
  return value as Record<string, unknown>;
}

// Valida tamanho e tipo de textos e remove espacos nas extremidades.
function requiredText(
  value: unknown,
  label: string,
  minimum: number,
  maximum: number,
): string {
  if (
    typeof value !== "string" ||
    value.trim().length < minimum ||
    value.trim().length > maximum
  ) {
    throw new AuthError(
      `${label} deve ter entre ${minimum} e ${maximum} caracteres.`,
      400,
      "DADOS_INVALIDOS",
    );
  }
  return value.trim();
}

// Valida cadastro e normaliza a identificacao para evitar diferencas de caixa.
export function validateRegistration(body: unknown): RegistrationInput {
  const input = readObject(body);
  const senha = input.senha;

  if (typeof senha !== "string" || senha.length < 12 || senha.length > 128) {
    throw new AuthError(
      "A senha deve ter entre 12 e 128 caracteres.",
      400,
      "DADOS_INVALIDOS",
    );
  }

  return {
    nome: requiredText(input.nome, "O nome", 2, 120),
    unidade: requiredText(input.unidade, "A unidade", 2, 120),
    identificacao: requiredText(input.identificacao, "A identificação", 3, 80)
      .toUpperCase(),
    // A senha nao e aparada: espacos podem fazer parte da senha escolhida.
    senha,
  };
}

// Formato interno dos dados validados para login.
export interface LoginInput {
  unidade: string;
  identificacao: string;
  senha: string;
  manterConectado: boolean;
}

// Valida credenciais e a opcao de sessao estendida enviada pelo cliente.
export function validateLogin(body: unknown): LoginInput {
  const input = readObject(body);
  const senha = input.senha;

  if (typeof senha !== "string" || senha.length === 0 || senha.length > 128) {
    throw new AuthError(
      "Informe uma senha válida.",
      400,
      "DADOS_INVALIDOS",
    );
  }
  if (
    input.manterConectado !== undefined &&
    typeof input.manterConectado !== "boolean"
  ) {
    throw new AuthError(
      "O campo manterConectado deve ser booleano.",
      400,
      "DADOS_INVALIDOS",
    );
  }

  return {
    unidade: requiredText(input.unidade, "A unidade", 2, 120),
    identificacao: requiredText(input.identificacao, "A identificação", 3, 80)
      .toUpperCase(),
    senha,
    manterConectado: input.manterConectado === true,
  };
}

// Somente um administrador pode decidir o cadastro e escolher entre estes perfis.
export function validateUserDecision(body: unknown): {
  decisao: "APROVAR" | "REJEITAR";
  perfil: "FARMACEUTICO" | "MEDICO";
} {
  const input = readObject(body);
  if (input.decisao !== "APROVAR" && input.decisao !== "REJEITAR") {
    throw new AuthError(
      "A decisão deve ser APROVAR ou REJEITAR.",
      400,
      "DECISAO_INVALIDA",
    );
  }

  if (
    input.perfil !== undefined &&
    input.perfil !== "FARMACEUTICO" &&
    input.perfil !== "MEDICO"
  ) {
    throw new AuthError(
      "O perfil deve ser FARMACEUTICO ou MEDICO.",
      400,
      "PERFIL_INVALIDO",
    );
  }
  // Rejeicao nao deve conter perfil, pois nenhum acesso sera concedido.
  if (input.decisao === "REJEITAR" && input.perfil !== undefined) {
    throw new AuthError(
      "Não informe um perfil ao rejeitar o cadastro.",
      400,
      "PERFIL_INVALIDO",
    );
  }

  return {
    decisao: input.decisao,
    perfil: input.perfil === "MEDICO" ? "MEDICO" : "FARMACEUTICO",
  };
}
