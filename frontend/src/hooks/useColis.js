import { useContext } from 'react';
import { ColisContext } from '../context/ColisContext.jsx';

export function useColis() {
  return useContext(ColisContext);
}
