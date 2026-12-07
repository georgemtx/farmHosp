// Perfis que a aplicacao reconhece. O cadastro publico nunca escolhe ADMINISTRADOR.
export type UserRole = "FARMACEUTICO" | "MEDICO" | "ADMINISTRADOR";

// Estado do processo de acesso de cada conta.
export type UserStatus = "PENDENTE" | "ATIVO" | "REJEITADO";

// Dados seguros do usuario, sem incluir a senha ou seu hash.
export interface AuthUser {
  id: string;
  nome: string;
  unidade: string;
  identificacao: string;
  perfil: UserRole;
  status: UserStatus;
}

// Marca semanticamente os dados de usuario anexados a uma requisicao autenticada.
export interface AuthenticatedUser extends AuthUser {}

// Campos que o endpoint publico de cadastro aceita.
export interface RegistrationInput {
  nome: string;
  unidade: string;
  identificacao: string;
  senha: string;
}
