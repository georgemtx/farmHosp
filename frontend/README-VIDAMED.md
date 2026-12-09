# VidaMed — identidade visual

Base: frontend(5).rar. Os logotipos fornecidos estão em public/images; as versões display apenas removem margem transparente. O componente brand.ts é compartilhado pela navbar e autenticação. O tema claro usa vermelho; o escuro utiliza azul e uma superfície clara sob a logo original para contraste. Cores de sucesso, aviso e erro foram preservadas. O endpoint Render e a comunicação sem JWT permanecem inalterados. Não usar dados reais de pacientes sem autorização no servidor.

## Execução

O arquivo original usa pnpm-lock.yaml e configura Vite na porta 8443. Execute `pnpm install --frozen-lockfile` e `pnpm run build`, depois `pnpm run dev --port 5173` para manter o endereço anterior (ou `pnpm run dev` para 8443). Alternativamente `npm install` e `npm run dev -- --port 5173`. O .env.example configura a API real; use VITE_USE_MOCK=true para demonstração.
