import { useState } from 'react';
import { FaMagnifyingGlass, FaLocationCrosshairs, FaXmark, FaClockRotateLeft } from 'react-icons/fa6';

function Busca({ aoBuscar, aoLocalizar, recentes, aoRemoverRecente, carregando }) {
  const [texto, setTexto] = useState('');

  const enviar = (evento) => {
    evento.preventDefault();
    const cidade = texto.trim();
    if (cidade) aoBuscar(cidade);
  };

  return (
    <div className='space-y-3'>
      <form onSubmit={enviar} className='flex gap-2' role='search'>
        <label className='relative flex-1'>
          <span className='sr-only'>Nome da cidade</span>
          <FaMagnifyingGlass className='pointer-events-none absolute left-4 z-10 top-1/2 -translate-y-1/2 text-white/60' aria-hidden />
          <input
            type='search'
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder='Buscar cidade…'
            className='w-full rounded-2xl bg-white/15 py-3 pl-11 pr-4 text-white placeholder-white/60 ring-1 ring-white/25 backdrop-blur-md outline-none transition focus:bg-white/25 focus:ring-2 focus:ring-white/70'
          />
        </label>
        <button
          type='submit'
          disabled={carregando}
          className='rounded-2xl bg-white px-5 font-semibold text-slate-800 shadow-lg transition hover:bg-white/90 disabled:opacity-60'
        >
          Buscar
        </button>
        <button
          type='button'
          onClick={aoLocalizar}
          title='Usar minha localização'
          aria-label='Usar minha localização'
          className='grid w-12 place-items-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/25'
        >
          <FaLocationCrosshairs />
        </button>
      </form>

      {recentes.length > 0 && (
        <ul className='flex flex-wrap items-center gap-2 text-sm' aria-label='Buscas recentes'>
          <li aria-hidden><FaClockRotateLeft className='text-white/60' /></li>
          {recentes.map((nome) => (
            <li key={nome} className='flex items-center rounded-full bg-white/15 ring-1 ring-white/20 backdrop-blur-md'>
              <button type='button' onClick={() => aoBuscar(nome)} className='py-1 pl-3 pr-1 hover:underline'>
                {nome}
              </button>
              <button
                type='button'
                onClick={() => aoRemoverRecente(nome)}
                aria-label={`Remover ${nome} das recentes`}
                className='rounded-full p-1.5 pr-2 text-white/60 hover:text-white'
              >
                <FaXmark />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Busca;
