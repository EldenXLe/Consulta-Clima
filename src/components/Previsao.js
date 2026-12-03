import { WiRaindrop } from 'react-icons/wi';
import { formatarTemp, formatarHora, resumirPorDia, urlIcone } from '../services/clima';
import { cartao } from './ClimaAtual';

const chuva = (pop) => (pop >= 0.1 ? `${Math.round(pop * 100)}%` : null);

function Previsao({ previsao, unidade }) {
  const { list, city } = previsao;
  const proximasHoras = list.slice(0, 8);
  const dias = resumirPorDia(list, city.timezone);
  // Escala comum para as barras de mín/máx dos dias.
  const menor = Math.min(...dias.map((d) => d.min));
  const maior = Math.max(...dias.map((d) => d.max));
  const faixa = maior - menor || 1;

  return (
    <div className='grid items-start gap-4 lg:grid-cols-5'>
      <section className={`${cartao} p-5 lg:col-span-3`} aria-labelledby='titulo-horas'>
        <h3 id='titulo-horas' className='text-sm font-semibold uppercase tracking-wide text-white/70'>Próximas 24 horas</h3>
        <ol className='rolagem mt-3 flex gap-2 overflow-x-auto pb-2'>
          {proximasHoras.map((item) => (
            <li key={item.dt} className='flex min-w-[4.5rem] flex-1 flex-col items-center rounded-2xl bg-white/10 px-2 py-3'>
              <span className='text-sm text-white/80'>{formatarHora(item.dt, city.timezone)}</span>
              <img src={urlIcone(item.weather[0].icon)} alt={item.weather[0].description} title={item.weather[0].description} className='-my-1 size-14' />
              <span className='font-semibold'>{formatarTemp(item.main.temp, unidade)}</span>
              <span className='flex h-5 items-center text-xs text-sky-100'>
                {chuva(item.pop) && <><WiRaindrop className='size-5' aria-hidden />{chuva(item.pop)}</>}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${cartao} p-5 lg:col-span-2`} aria-labelledby='titulo-dias'>
        <h3 id='titulo-dias' className='text-sm font-semibold uppercase tracking-wide text-white/70'>Próximos dias</h3>
        <ol className='mt-2 divide-y divide-white/15'>
          {dias.map((dia, i) => (
            <li key={dia.chave} className='grid grid-cols-[3.5rem_2.5rem_3rem_1fr] items-center gap-2 py-1.5'>
              <span className='font-medium capitalize'>{i === 0 ? 'Hoje' : dia.nome}</span>
              <img src={urlIcone(dia.tempo.icon)} alt={dia.tempo.description} title={dia.tempo.description} className='size-10' />
              <span className='flex items-center text-xs text-sky-100'>
                {chuva(dia.chuva) && <><WiRaindrop className='size-5' aria-hidden />{chuva(dia.chuva)}</>}
              </span>
              <div className='flex items-center gap-2 text-sm'>
                <span className='w-8 text-right text-white/70'>{formatarTemp(dia.min, unidade)}</span>
                <span className='relative h-1.5 flex-1 rounded-full bg-white/20'>
                  <span
                    className='absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-300 to-amber-300'
                    style={{ left: `${((dia.min - menor) / faixa) * 100}%`, right: `${((maior - dia.max) / faixa) * 100}%` }}
                  />
                </span>
                <span className='w-8 font-semibold'>{formatarTemp(dia.max, unidade)}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export default Previsao;
