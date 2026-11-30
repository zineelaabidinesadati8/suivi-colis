import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';

// Toast local : les actions métier peuvent l'appeler via l'événement app:notification.
export default function Notifications() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    const handler = (event) => { setMessage(event.detail?.message || ''); };
    window.addEventListener('app:notification', handler);
    return () => window.removeEventListener('app:notification', handler);
  }, []);
  if (!message) return null;
  return <div className="app-toast" role="status" onClick={() => setMessage('')}><Bell size={16} /> {message} <button type="button" aria-label="Fermer" onClick={() => setMessage('')}>×</button></div>;
}
export function notify(message) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('app:notification', { detail: { message } }));
}
