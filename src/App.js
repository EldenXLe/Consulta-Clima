import { useCallback, useEffect, useRef, useState } from 'react';
import { WiDaySunny } from 'react-icons/wi';
import useGeolocation from './hooks/useGeolocation';
import usePersistente from './hooks/usePersistente';
import { buscarClima, formatarTemp, temaDoTempo } from './services/clima';
import Busca from './components/Busca';
import ClimaAtual, { cartao } from './components/ClimaAtual';
import Previsao from './components/Previsao';

const MAX_RECENTES = 5;

function Carregando() {
  return (
    <div className='grid animate-pulse gap-4 lg:grid-cols-5' aria-label='Carregando clima' role='status'>
      <div className={`${cartao} h-72 lg:col-span-3`} />
      <div className='grid grid-cols-2 gap-4 lg:col-span-2'>
        {Array.from({ length: 6 }, (_, i) => <div key={i} className={`${cartao} h-20`} />)}
      </div>
    </div>
  );
}

function App() {
  const { location, error: erroGeo, solicitar } = useGeolocation();
  const [unidade, setUnidade] = usePersistente('clima:unidade', 'C');
  const [recentes, setRecentes] = usePersistente('clima:recentes', []);
  const [estado, setEstado] = useState({ carregando: false, dados: null, erro: '' });
  const ultimaBusca = useRef(0);

  const buscar = useCallback(async (local) => {
    const id = ++ultimaBusca.current;
    setEstado((e) => ({ ...e, carregando: true, erro: '' }));
    try {
      const dados = await buscarClima(local);
      if (id !== ultimaBusca.current) return; // uma busca mais nova já foi feita
      setEstado({ carregando: false, dados, erro: '' });
      if (local.cidade) {
        const nome = dados.atual.name;
        setRecentes((r) => [nome, ...r.filter((c) => c.toLowerCase() !== nome.toLowerCase())].slice(0, MAX_RECENTES));
      }
    } catch (err) {
      if (id === ultimaBusca.current) setEstado((e) => ({ ...e, carregando: false, erro: err.message }));
    }
  }, [setRecentes]);

  // Enquanto a localização não chega (ou se for negada), mostra a última cidade buscada.
  useEffect(() => {
    if (recentes[0]) buscar({ cidade: recentes[0] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (location) buscar(location);
  }, [location, buscar]);

  useEffect(() => {
    if (erroGeo) setEstado((e) => ({ ...e, carregando: false, erro: erroGeo }));
  }, [erroGeo]);

  const { carregando, dados, erro } = estado;

  useEffect(() => {
    document.title = dados
      ? `${formatarTemp(dados.atual.main.temp, unidade)} ${dados.atual.name} · Consulta Clima`
      : 'Consulta Clima';
  }, [dados, unidade]);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${temaDoTempo(dados?.atual.weather[0])} text-white`}>
      <div className='mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6'>
        <header className='flex items-center justify-between gap-4'>
          <h1 className='flex items-center gap-1 text-2xl font-bold tracking-tight'>
            <WiDaySunny className='size-10 text-amber-300' aria-hidden />
            Consulta Clima
          </h1>
          <div className='flex rounded-full bg-white/15 p-1 ring-1 ring-white/25 backdrop-blur-md' role='group' aria-label='Unidade de temperatura'>
            {['C', 'F'].map((u) => (
              <button
                key={u}
                type='button'
                onClick={() => setUnidade(u)}
                aria-pressed={unidade === u}
                className={`rounded-full px-3 py-1 text-sm font-semibold transition ${unidade === u ? 'bg-white text-slate-800' : 'text-white/80 hover:text-white'}`}
              >
                °{u}
              </button>
            ))}
          </div>
        </header>

        <Busca
          aoBuscar={(cidade) => buscar({ cidade })}
          aoLocalizar={solicitar}
          recentes={recentes}
          aoRemoverRecente={(nome) => setRecentes((r) => r.filter((c) => c !== nome))}
          carregando={carregando}
        />

        {erro && (
          <p role='alert' className='rounded-2xl bg-red-500/30 px-4 py-3 ring-1 ring-red-200/40 backdrop-blur-md'>
            {erro}
          </p>
        )}

        <main className={`flex-1 space-y-4 transition-opacity ${carregando && dados ? 'opacity-60' : ''}`} aria-busy={carregando}>
          {dados ? (
            <>
              <ClimaAtual atual={dados.atual} unidade={unidade} />
              <Previsao previsao={dados.previsao} unidade={unidade} />
            </>
          ) : carregando ? (
            <Carregando />
          ) : (
            <div className={`${cartao} p-10 text-center`}>
              <WiDaySunny className='mx-auto size-24 text-amber-300' aria-hidden />
              <p className='mt-2 text-xl font-semibold'>Pesquise uma cidade para ver o clima</p>
              <p className='mt-1 text-white/70'>Ou toque no botão de localização para usar onde você está.</p>
            </div>
          )}
        </main>

        <footer className='text-center text-xs text-white/60'>
          Dados fornecidos pela{' '}
          <a href='https://openweathermap.org/' target='_blank' rel='noreferrer' className='underline hover:text-white'>OpenWeather</a>
          {' · '}
          <a href='https://github.com/EldenXLe/Consulta-Clima' target='_blank' rel='noreferrer' className='underline hover:text-white'>Código no GitHub</a>
        </footer>
      </div>
    </div>
  );
}

export default App;
