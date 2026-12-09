import type { Request, Response } from "express";

import * as service from "../services/usuarioService.js";

// Listar usuários
export async function listar(req: Request, res: Response) {
  try {
    const resultado = await service.listarUsuarios();

    res.json(resultado);
  } catch (erro) {
    console.error("Erro ao buscar usuários:", erro);

    res.status(500).json({
      erro: "Erro ao buscar usuários.",
    });
  }
}

// Buscar usuário por ID
export async function buscar(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    const resultado = await service.buscarUsuario(id);

    res.json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & {
      statusCode?: number;
    };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao buscar usuário.",
    });
  }
}

// Cadastrar usuário
export async function cadastrar(req: Request, res: Response) {
  try {
    const usuarioId = obterUsuarioId(req);

    const resultado = await service.cadastrarUsuario(req.body, usuarioId);

    res.status(201).json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & {
      statusCode?: number;
    };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao cadastrar usuário.",
    });
  }
}

// Atualizar usuário
export async function atualizar(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const usuarioId = obterUsuarioId(req);

    const resultado = await service.atualizarUsuario(id, req.body, usuarioId);

    res.json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & {
      statusCode?: number;
    };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao atualizar usuário.",
    });
  }
}

// Desativar usuário
export async function desativar(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const usuarioId = obterUsuarioId(req);

    const resultado = await service.desativarUsuario(id, usuarioId);

    res.json({
      mensagem: "Usuário desativado com sucesso.",
      usuario: resultado,
    });
  } catch (erro) {
    const erroApp = erro as Error & {
      statusCode?: number;
    };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao desativar usuário.",
    });
  }
}

// Identificar usuário responsável, quando informado
function obterUsuarioId(req: Request): number | null {
  const idInformado = req.header("x-usuario-id");

  if (!idInformado) {
    return null;
  }

  const id = Number(idInformado);

  return Number.isInteger(id) && id > 0 ? id : null;
}

// Realizar login
export async function login(req: Request, res: Response) {
  try {
    const resultado = await service.login(req.body);

    res.json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & {
      statusCode?: number;
    };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao realizar login.",
    });
  }
}
