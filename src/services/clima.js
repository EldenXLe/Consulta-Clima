const API_URL = 'https://api.openweathermap.org/data/2.5';

async function chamarApi(endpoint, { lat, lon, cidade }) {
  const apiKey = process.env.REACT_APP_OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new Error('Chave da API não configurada. Defina REACT_APP_OPENWEATHER_API_KEY no arquivo .env.');
  }

  const local = cidade ? `q=${encodeURIComponent(cidade)}` : `lat=${lat}&lon=${lon}`;
  let resposta;
  try {
    resposta = await fetch(`${API_URL}/${endpoint}?${local}&appid=${apiKey}&units=metric&lang=pt_br`);
  } catch {
    throw new Error('Sem conexão com a internet. Verifique sua rede e tente novamente.');
  }

  if (resposta.status === 404) throw new Error('Cidade não encontrada. Confira o nome e tente novamente.');
  if (resposta.status === 401) throw new Error('Chave da API inválida ou ainda não ativada.');
  if (!resposta.ok) throw new Error('Não foi possível buscar os dados do clima. Tente novamente em instantes.');
  return resposta.json();
}

// Clima atual + previsão de 5 dias (de 3 em 3 horas), em paralelo.
export async function buscarClima(local) {
  const [atual, previsao] = await Promise.all([
    chamarApi('weather', local),
    chamarApi('forecast', local),
  ]);
  return { atual, previsao };
}

// Data já deslocada para o fuso da cidade: ler sempre com getters/formatos em UTC.
const dataLocal = (unix, fuso) => new Date((unix + fuso) * 1000);

export const formatarHora = (unix, fuso) => dataLocal(unix, fuso).toISOString().slice(11, 16);

export const formatarDataCompleta = (unix, fuso) =>
  dataLocal(unix, fuso).toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
  });

// Agrupa a previsão de 3 em 3 horas em um resumo por dia (no fuso da cidade).
export function resumirPorDia(lista, fuso) {
  const dias = new Map();
  for (const item of lista) {
    const data = dataLocal(item.dt, fuso);
    const chave = data.toISOString().slice(0, 10);
    const distancia = Math.abs(data.getUTCHours() - 12);
    const dia = dias.get(chave);
    if (!dia) {
      dias.set(chave, {
        chave,
        nome: data.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' }).replace('.', ''),
        min: item.main.temp_min,
        max: item.main.temp_max,
        chuva: item.pop ?? 0,
        tempo: item.weather[0],
        distancia,
      });
      continue;
    }
    dia.min = Math.min(dia.min, item.main.temp_min);
    dia.max = Math.max(dia.max, item.main.temp_max);
    dia.chuva = Math.max(dia.chuva, item.pop ?? 0);
    // O ícone do dia é o do horário mais próximo do meio-dia.
    if (distancia < dia.distancia) {
      dia.tempo = item.weather[0];
      dia.distancia = distancia;
    }
  }
  return [...dias.values()].slice(0, 5);
}

// A API responde em °C e m/s; a conversão para °F/mph é local, sem nova requisição.
export const formatarTemp = (celsius, unidade) =>
  `${Math.round(unidade === 'F' ? (celsius * 9) / 5 + 32 : celsius)}°`;

export const formatarVento = (ms, unidade) =>
  unidade === 'F' ? `${Math.round(ms * 2.237)} mph` : `${Math.round(ms * 3.6)} km/h`;

const DIRECOES = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
export const direcaoVento = (graus) => DIRECOES[Math.round(graus / 45) % 8];

export const urlIcone =(icone, tamanho = '2x') => `https://openweathermap.org/img/wn/${icone}@${tamanho}.png`;

// Fundo da página conforme a condição do tempo e se é dia ou noite.
export function temaDoTempo(tempo) {
  if (!tempo) return 'from-sky-500 to-indigo-800';
  const noite = tempo.icon.endsWith('n');
  switch (tempo.main) {
    case 'Clear':
      return noite ? 'from-indigo-950 to-slate-900' : 'from-sky-400 to-blue-700';
    case 'Clouds':
      return noite ? 'from-slate-700 to-slate-950' : 'from-slate-400 to-slate-700';
    case 'Rain':
    case 'Drizzle':
      return 'from-slate-600 to-blue-950';
    case 'Thunderstorm':
      return 'from-gray-800 to-purple-950';
    case 'Snow':
      return 'from-sky-300 to-slate-600';
    default:
      return 'from-gray-400 to-gray-700';
  }
}
