> **Documento histórico.** Para a versão atual sem JWT, consulte `README-INTEGRACAO-RENDER.md`. Os contratos anteriores de cookies/sessão não são usados nesta versão.

# FarmaHosp — autenticação e perfil

Execute `npm ci`, copie `.env.example` para `.env` e execute `npm run build` e `npm run dev`. Acesse `/#/medicamentos` para abrir o menu Minha conta. Login e cadastro também estão em `/#/login` e `/#/cadastro`.

O modo mock permite consultar as telas e simular cadastro, mas não autentica. Para integração use VITE_USE_MOCK=false. O backend deve fornecer POST /api/auth/register, POST /api/auth/login (retorno {usuario: {id,nome,email,matricula,unidade,perfil}}), GET /api/auth/me (mesmo usuário ou 401) e POST /api/auth/logout (204 ou 200). Requisições de autenticação usam credentials: include. Configure cookie HttpOnly, CORS com origem explícita e credenciais, proteção CSRF e autorização de cada endpoint. O frontend ainda permite navegação direta aos módulos para desenvolvimento; não é controle de acesso. O backend deve proteger dados e operações. O logout limpa o carrinho local.

A imagem hospitalar não estava no arquivo recebido. O CSS tenta public/images/farmacia-hospital.jpg e usa a URL original como alternativa; adicione uma cópia autorizada para uso offline. Os logos existentes foram preservados. Não foram incluídos .env, node_modules ou dist. Build Vite não validado neste ambiente por falta de dependências npm em cache.
