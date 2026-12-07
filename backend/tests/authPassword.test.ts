import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hashPassword, verifyPassword } from "../src/utils/authPassword.js";
import {
  AuthError,
  validateLogin,
  validateRegistration,
  validateUserDecision,
} from "../src/utils/authValidation.js";

// Verifica que hashes sao salteados, funcionam para a senha certa e rejeitam outra.
describe("auth password handling", () => {
  it("hashes passwords and verifies only the matching value", async () => {
    const hash = await hashPassword("correct horse battery staple");

    assert.match(hash, /^scrypt\$16384\$8\$1\$/);
    assert.equal(await verifyPassword("correct horse battery staple", hash), true);
    assert.equal(await verifyPassword("wrong password", hash), false);
  });

  it("rejects malformed or unsupported password hashes", async () => {
    assert.equal(await verifyPassword("any password", "plaintext"), false);
    assert.equal(
      await verifyPassword(
        "any password",
        "scrypt$999999$8$1$YWFhYWFhYWFhYWFhYWFhYQ$YWFh",
      ),
      false,
    );
  });
});

// Garante as regras de entrada e que o cliente nao possa atribuir privilegios.
describe("auth request validation", () => {
  it("normalizes the professional identifier and never accepts a public role", () => {
    const registration = validateRegistration({
      nome: "  Ana Silva ",
      unidade: " Farmácia Central ",
      identificacao: " drt-123 ",
      senha: "correct horse battery staple",
      perfil: "ADMINISTRADOR",
    });

    assert.deepEqual(registration, {
      nome: "Ana Silva",
      unidade: "Farmácia Central",
      identificacao: "DRT-123",
      senha: "correct horse battery staple",
    });
  });

  it("requires a long password and a valid decision profile", () => {
    assert.throws(
      () =>
        validateRegistration({
          nome: "Ana Silva",
          unidade: "Farmácia Central",
          identificacao: "DRT-123",
          senha: "short",
        }),
      AuthError,
    );
    assert.throws(
      () => validateUserDecision({ decisao: "APROVAR", perfil: "ADMINISTRADOR" }),
      AuthError,
    );
  });

  it("rejects non-boolean keep-signed-in options", () => {
    assert.throws(
      () =>
        validateLogin({
          unidade: "Farmácia Central",
          identificacao: "DRT-123",
          senha: "correct horse battery staple",
          manterConectado: "yes",
        }),
      AuthError,
    );
  });
});
