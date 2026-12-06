# FarmaHosp — Frontend

Projeto original atualizado: HTML/CSS, TypeScript, Bootstrap e Vite. Requer Node compatível com a versão de Vite do package.json e acesso ao registry npm.

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
npm run build
```

Modo demonstração (`VITE_USE_MOCK=true`): catálogo e prescrições fictícias; finalizar dispensação fica desabilitado, histórico sem registros reais. Para integrar, defina `VITE_USE_MOCK=false` e `VITE_API_URL=http://localhost:3000/api`, reinicie Vite. Consulte CONTRATO_BACKEND.md. Não há backend neste pacote.

Rotas: #/medicamentos, #/prescricoes, #/dispensacao, #/historico. Catálogo mantém filtro por lote; ação abre dispensação. Escolha a prescrição, adicione itens manualmente, confirme. Troca de prescrição limpa carrinho após confirmação. Carrinho em memória (não persistido em reload). Prescrições somente leitura. Dispensação parcial é proposta a confirmar. O histórico é básico, sem filtros/paginação. Autenticação e testes E2E ainda pendentes.

Validação nesta entrega: checagem TypeScript 5.8.3 com declarações auxiliares para dependências externas; npm ci offline não conseguiu instalar dependências, portanto build Vite e testes de navegador não foram executados.
