import { useState, useEffect, useCallback } from 'react';

const MENSAGENS = {
  1: 'Permissão de localização negada. Pesquise uma cidade ou libere o acesso no navegador.',
  2: 'Não foi possível determinar sua localização.',
  3: 'Tempo esgotado ao obter sua localização.',
};

function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);

  const solicitar = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocalização não é suportada pelo seu navegador.');
      return;
    }
    setError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setLocation({ lat: coords.latitude, lon: coords.longitude }),
      (err) => setError(MENSAGENS[err.code] ?? err.message),
      { timeout: 10000, maximumAge: 600000 }
    );
  }, []);

  useEffect(solicitar, [solicitar]);

  return { location, error, solicitar };
}

export default useGeolocation;
