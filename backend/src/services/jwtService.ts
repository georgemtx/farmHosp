import jwt, {
  type JwtPayload,
  type SignOptions,
} from "jsonwebtoken";

export interface IdentidadeToken {
  id: number;
  perfil: string;
}

export class ErroTokenInvalido extends Error {}

function obterSegredo(): string {
  const segredo = process.env.JWT_SECRET?.trim();

  if (!segredo) {
    throw new Error("JWT_SECRET não definida.");
  }

  return segredo;
}

export function gerarToken(identidade: IdentidadeToken): string {
  const opcoes: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN || "8h") as SignOptions["expiresIn"],
  };

  return jwt.sign(
    {
      id: identidade.id,
      perfil: identidade.perfil,
    },
    obterSegredo(),
    opcoes,
  );
}

export function validarToken(token: string): IdentidadeToken {
  try {
    const payload = jwt.verify(token, obterSegredo());

    if (
      typeof payload === "string" ||
      !Number.isInteger((payload as JwtPayload).id) ||
      Number((payload as JwtPayload).id) <= 0 ||
      typeof (payload as JwtPayload).perfil !== "string"
    ) {
      throw new ErroTokenInvalido();
    }

    return {
      id: Number((payload as JwtPayload).id),
      perfil: (payload as JwtPayload).perfil as string,
    };
  } catch (erro) {
    if (erro instanceof ErroTokenInvalido) {
      throw erro;
    }

    throw new ErroTokenInvalido("Token inválido ou expirado.");
  }
}
