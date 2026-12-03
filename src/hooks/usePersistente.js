import { useState, useEffect } from 'react';

// useState que sobrevive ao recarregar a página (localStorage).
function usePersistente(chave, inicial) {
  const [valor, setValor] = useState(() => {
    try {
      const salvo = localStorage.getItem(chave);
      return salvo !== null ? JSON.parse(salvo) : inicial;
    } catch {
      return inicial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      // Armazenamento cheio ou bloqueado: a preferência só não é salva.
    }
  }, [chave, valor]);

  return [valor, setValor];
}

export default usePersistente;
