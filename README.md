# Niel Barbershop

Demonstração do site da barbearia, com galeria de cortes, antes e depois, agendamento em três etapas e painel para administrar horários, serviços e pagamentos simulados.

## Rodar localmente

Use Node.js 22.12+ ou 24 LTS e npm. Na raiz do repositório, execute:

```sh
npm ci
npm run dev
```

Para verificar os tipos e gerar a pasta `dist`, execute `npm run build`. Para conferir o resultado localmente, execute `npm run preview`.

## Vercel

Importe `CA10V1ANA/niel-barber` pelo GitHub e selecione a branch `main`. Mantenha a raiz do repositório como diretório do projeto. O arquivo `vercel.json` configura Vite, o comando de build, a saída em `dist` e a navegação direta nas rotas. A demonstração dispensa variáveis de ambiente.

## Testar o fluxo

1. Em `/agendar`, escolha um serviço, use uma vaga e preencha dados fictícios.
2. Em `/painel`, abra o pedido do dia ou expanda “Outras datas” e confirme o atendimento.
3. Confira a mudança em `/meus-horarios` no mesmo navegador e domínio.
4. Em Agenda, selecione uma vaga livre e confirme um encaixe. Em Financeiro, confira os dados simulados por período.

Os dados ficam no localStorage do navegador. O painel é aberto para demonstração e a opção “Resetar demo” restaura os exemplos nesse navegador. Use apenas dados fictícios. Esta versão não faz reservas reais nem envia notificações externas.

## Front-end

- React, TypeScript, React Router e Vite para interface, navegação e compilação.
- Tailwind CSS, CSS próprio, Motion e Lucide React para estilo, movimento e ícones.
- React Hook Form e Zod para o formulário do cliente.
- TanStack Query para o estado compartilhado da demonstração local.
- Recharts para o gráfico de faturamento, carregado ao abrir o financeiro.
