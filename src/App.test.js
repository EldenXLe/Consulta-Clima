import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';
import { resumirPorDia, formatarTemp, direcaoVento, formatarHora } from './services/clima';

const tempo = { main: 'Clear', description: 'céu limpo', icon: '01d' };
const atual = {
  name: 'Recife', dt: 1764680400, timezone: -10800, visibility: 10000,
  sys: { country: 'BR', sunrise: 1764662400, sunset: 1764708000 },
  main: { temp: 18.4, feels_like: 33, temp_min: 28, temp_max: 31, humidity: 70, pressure: 1012 },
  wind: { speed: 5, deg: 120 }, weather: [tempo],
};
const item = (dt, min, max, pop = 0) => ({ dt, pop, weather: [tempo], main: { temp: max, temp_min: min, temp_max: max } });
const previsao = {
  city: { timezone: -10800 },
  list: Array.from({ length: 16 }, (_, i) => item(1764680400 + i * 10800, 20 + i, 25 + i, i / 20)),
};

const respostaOk = (corpo) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(corpo) });

beforeEach(() => {
  localStorage.clear();
  process.env.REACT_APP_OPENWEATHER_API_KEY = 'teste';
  global.fetch = jest.fn((url) => {
    if (url.includes('q=Cidadeinexistente')) return Promise.resolve({ ok: false, status: 404 });
    return respostaOk(url.includes('/forecast') ? previsao : atual);
  });
});

test('busca uma cidade e mostra o clima, a previsão e salva nas recentes', async () => {
  render(<App />);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '  recife ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));

  expect(await screen.findByRole('heading', { name: /Recife/ })).toBeInTheDocument();
  expect(screen.getByText('18°')).toBeInTheDocument();
  expect(screen.getByText('Hoje')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('q=recife'));
  expect(screen.getByRole('list', { name: 'Buscas recentes' })).toHaveTextContent('Recife');
  await waitFor(() => expect(JSON.parse(localStorage.getItem('clima:recentes'))).toEqual(['Recife']));

  fireEvent.click(screen.getByRole('button', { name: '°F' }));
  expect(screen.getByText('65°')).toBeInTheDocument();
});

test('mostra erro amigável para cidade inexistente', async () => {
  render(<App />);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Cidadeinexistente' } });
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));
  expect(await screen.findByText(/Cidade não encontrada/)).toBeInTheDocument();
});

test('resumirPorDia agrupa pelo fuso da cidade, com mín/máx e chance de chuva', () => {
  const dias = resumirPorDia(previsao.list, -10800);
  // 02/12 às 10h locais + 16 passos de 3h → 02/12 (5 itens) e 03/12 (8) e 04/12 (3)
  expect(dias.map((d) => d.chave)).toEqual(['2025-12-02', '2025-12-03', '2025-12-04']);
  expect(dias[0]).toMatchObject({ min: 20, max: 29, chuva: 0.2 });
  expect(dias[1]).toMatchObject({ min: 25, max: 37 });
});

test('formatações', () => {
  expect(formatarTemp(-0.4, 'C')).toBe('0°');
  expect(formatarTemp(100, 'F')).toBe('212°');
  expect(direcaoVento(350)).toBe('N');
  expect(direcaoVento(225)).toBe('SO');
  expect(formatarHora(1764680400, -10800)).toBe('10:00');
});
