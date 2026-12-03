import { WiHumidity, WiStrongWind, WiBarometer, WiFog, WiSunrise, WiSunset } from 'react-icons/wi';
import {
  formatarTemp, formatarVento, direcaoVento, formatarHora, formatarDataCompleta, urlIcone,
} from '../services/clima';

const cartao = 'rounded-3xl bg-white/15 ring-1 ring-white/25 backdrop-blur-md shadow-xl';

function Detalhe({ Icone, rotulo, valor }) {
  return (
    <div className={`${cartao} flex items-center gap-2 p-3 sm:gap-3 sm:p-4`}>
      <Icone className='size-8 shrink-0 text-white/80 sm:size-10' aria-hidden />
      <div>
        <p className='text-xs uppercase tracking-wide text-white/70'>{rotulo}</p>
        <p className='text-lg font-semibold'>{valor}</p>
      </div>
    </div>
  );
}

function ClimaAtual({ atual, unidade }) {
  const { name, sys, main, wind, visibility, weather, dt, timezone } = atual;
  const tempo = weather[0];

  return (
    <section className='grid gap-4 lg:grid-cols-5' aria-label={`Clima atual em ${name}`}>
      <div className={`${cartao} relative overflow-hidden p-6 lg:col-span-3`}>
        <p className='text-sm text-white/80 first-letter:uppercase'>{formatarDataCompleta(dt, timezone)}</p>
        <h2 className='mt-1 text-3xl font-bold'>
          {name}
          {sys.country && <span className='ml-2 align-middle text-base font-medium text-white/70'>{sys.country}</span>}
        </h2>

        <div className='mt-4 flex items-center'>
          <span className='text-8xl font-extralight leading-none tracking-tighter'>{formatarTemp(main.temp, unidade)}</span>
          <img src={urlIcone(tempo.icon, '4x')} alt='' className='-my-6 size-36 drop-shadow-xl' />
        </div>

        <p className='mt-2 text-xl first-letter:uppercase'>{tempo.description}</p>
        <p className='mt-1 text-white/80'>
          Sensação de {formatarTemp(main.feels_like, unidade)} · Máx {formatarTemp(main.temp_max, unidade)} · Mín {formatarTemp(main.temp_min, unidade)}
        </p>
        <p className='mt-4 text-xs text-white/60'>Atualizado às {formatarHora(dt, timezone)} (horário local)</p>
      </div>

      <div className='grid grid-cols-2 gap-4 lg:col-span-2'>
        <Detalhe Icone={WiHumidity} rotulo='Umidade' valor={`${main.humidity}%`} />
        <Detalhe Icone={WiStrongWind} rotulo='Vento' valor={`${formatarVento(wind.speed, unidade)} ${direcaoVento(wind.deg)}`} />
        <Detalhe Icone={WiBarometer} rotulo='Pressão' valor={`${main.pressure} hPa`} />
        <Detalhe Icone={WiFog} rotulo='Visibilidade' valor={visibility != null ? `${(visibility / 1000).toFixed(1)} km` : '—'} />
        <Detalhe Icone={WiSunrise} rotulo='Nascer do sol' valor={formatarHora(sys.sunrise, timezone)} />
        <Detalhe Icone={WiSunset} rotulo='Pôr do sol' valor={formatarHora(sys.sunset, timezone)} />
      </div>
    </section>
  );
}

export { cartao };
export default ClimaAtual;
