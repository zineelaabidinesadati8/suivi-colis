import { useContext } from 'react';
import { TarifsContext } from '../context/TarifsContext.jsx';

export const useTarifs = () => useContext(TarifsContext);
