# VidaMed — Recursos de acessibilidade

O botão de acessibilidade fica na barra superior, junto ao botão de tema, inclusive no login e cadastro. O painel permite escolher contraste padrão, amarelo/preto, preto/branco ou preto/amarelo, tamanho de texto, espaçamento e fonte. O padrão restaura o tema vermelho claro ou azul escuro que estiver ativo. As preferências são locais e independentes do login. A fonte OpenDyslexic é utilizada se instalada no dispositivo, caso contrário Arial é o fallback; não há fonte externa nova.

Use Tab, setas nas opções de rádio, Enter/Espaço e Escape para fechar. O foco retorna ao botão. O painel nativo dialog bloqueia a interação com a página atrás enquanto aberto. Restaurar padrões não altera a preferência de tema. O gráfico observa as alterações de contraste.

Instalação: `npm ci`, copiar `.env.example` para `.env` se necessário, `npm run build`, `npm run dev`. Nenhuma dependência nova. Os arquivos `.env`, `node_modules` e `dist` foram omitidos do pacote. A configuração de Vite já corrigida foi preservada.

Validação: verificar cada opção, persistência após recarga, tema claro/escuro, login, cadastro, Dashboard, tabelas, modais Bootstrap e telas estreitas. Não é uma certificação WCAG; exige testes manuais e com tecnologias assistivas. O backend e os serviços de autenticação não foram alterados.
