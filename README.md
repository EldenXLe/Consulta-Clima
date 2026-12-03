# Consulta Clima

Aplicação React que mostra o clima da sua localização assim que a página abre, com previsão para as próximas 24 horas e os próximos 5 dias, e permite pesquisar qualquer cidade do mundo.

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![OpenWeather](https://img.shields.io/badge/API-OpenWeather-EB6E4B?style=flat-square)

**Demo:** [consulta-clima-ten.vercel.app](https://consulta-clima-ten.vercel.app)

![Clima atual, detalhes e previsão](docs/app.jpg)

## Funcionalidades

- **Clima da localização atual:** usa a Geolocation API do navegador (com permissão) e um botão para atualizar a localização a qualquer momento.
- **Busca por cidade** pelo botão ou pela tecla Enter.
- **Clima atual completo:** temperatura, sensação térmica, mínima/máxima, umidade, vento (velocidade e direção), pressão, visibilidade, nascer e pôr do sol, sempre no horário local da cidade.
- **Previsão:** próximas 24 horas (de 3 em 3 horas) e próximos 5 dias, com chance de chuva e barra de variação de temperatura.
- **°C / °F** com um clique, sem nova requisição (a preferência fica salva).
- **Buscas recentes:** as últimas 5 cidades ficam salvas e a última é carregada ao abrir a página.
- **Fundo dinâmico** conforme o tempo (sol, nuvens, chuva, tempestade, neve) e se é dia ou noite.
- **Tratamento de erros:** cidade inexistente, localização negada, chave inválida e falta de conexão, com mensagens em português.
- Layout responsivo (celular e desktop) e acessível (rótulos, `aria-*`, navegação por teclado).

## Tecnologias

- React 18 (Create React App), com hooks customizados `useGeolocation` e `usePersistente` (localStorage)
- Tailwind CSS 3 e react-icons
- Fetch API para a OpenWeather: [Current Weather](https://openweathermap.org/current) e [5 day forecast](https://openweathermap.org/forecast5), ambas do plano gratuito
- Jest + Testing Library

## Estrutura

```
src/
├── App.js                    # Estado da busca, tema e layout da página
├── components/
│   ├── Busca.js              # Campo de busca, botão de localização e buscas recentes
│   ├── ClimaAtual.js         # Cartão principal e detalhes do clima atual
│   └── Previsao.js           # Próximas 24 horas e próximos dias
├── hooks/
│   ├── useGeolocation.js
│   └── usePersistente.js
└── services/clima.js         # Chamadas à API, erros, agrupamento da previsão e formatações
```

## Como executar

Pré-requisitos: Node.js 18+ e uma chave gratuita da OpenWeather ([criar aqui](https://home.openweathermap.org/api_keys)).

```bash
git clone https://github.com/EldenXLe/Consulta-Clima.git
cd Consulta-Clima
npm install
cp .env.example .env      # e coloque sua chave em REACT_APP_OPENWEATHER_API_KEY
npm start
```

Acesse `http://localhost:3000`. Para rodar os testes: `npm test`.

### Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `REACT_APP_OPENWEATHER_API_KEY` | Chave da OpenWeather. No deploy, configure em *Settings → Environment Variables* da Vercel |

> Em uma aplicação 100% front-end, a chave fica visível no navegador. Por isso ela não fica no repositório: é lida do ambiente.
