# FarmaHosp

Frontend de gestão farmacêutica hospitalar em HTML, CSS, TypeScript, Bootstrap,
Chart.js e Vite. A aplicação inclui catálogo, prescrições, dispensação, histórico
e painel operacional.

## Desenvolvimento

Use Node.js 22 e pnpm. Execute `pnpm install` para instalar as dependências,
`pnpm run dev` para desenvolvimento local e `pnpm run build` para verificar
o TypeScript e gerar `dist/`. No Figma Make, o servidor é iniciado automaticamente.

Na prévia de desenvolvimento, use **Explorar demonstração** na tela de login para
navegar com dados fictícios. O modo não autentica usuários nem realiza dispensações
reais. Para o ambiente de testes, também é possível ativá-lo explicitamente com
`VITE_USE_MOCK=true`.

Sem o modo de demonstração, o app abre no login e usa a API configurada em
`VITE_API_URL` ou a URL original do projeto. O login recebe um JWT e a sessão
é mantida em `sessionStorage`; o token é enviado automaticamente no cabeçalho
`Authorization: Bearer`. Esse armazenamento reduz a persistência entre abas,
mas continua sujeito a XSS, portanto o frontend não deve carregar scripts de
terceiros sem revisão. Os controles de perfil do frontend não substituem a
autorização do servidor.
