import type { Usuario } from '../types/auth.types';
let atual: Usuario | null = null;
export const authStore = {
  obterUsuario: () => atual ? {...atual} : null,
  definirUsuario(usuario: Usuario): void { atual = {...usuario}; window.dispatchEvent(new Event('auth:changed')); },
  limpar(): void { atual = null; window.dispatchEvent(new Event('auth:changed')); }
};
