import { useContext } from 'react';
import { UsersContext } from '../context/UsersContext.jsx';

export const useUsers = () => useContext(UsersContext);
