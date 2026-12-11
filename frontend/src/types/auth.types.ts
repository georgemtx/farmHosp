export type UnidadeFarmaceutica =
  | "CENTRAL"
  | "UTI"
  | "CENTRO_CIRURGICO"
  | "ONCOLOGIA";

export type PerfilProfissional =
  | "FARMACEUTICO"
  | "ENFERMEIRO"
  | "TECNICO_ENFERMAGEM"
  | "MEDICO"
  | "ADMIN"
  | "ADMINISTRADOR";

export interface CadastroDTO {
  nome: string;
  email: string;
  matricula: string;
  unidade: UnidadeFarmaceutica;
  perfil: PerfilProfissional;
  senha: string;
}

export interface LoginDTO {
  usuario: string;
  senha: string;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  matricula: string;
  unidade: UnidadeFarmaceutica;
  perfil: PerfilProfissional;
}

export interface CadastroResponse {
  id?: number;
  status?: "PENDENTE" | "ATIVO";
  message: string;
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}
