import { hydrateRoot } from 'react-dom/client';
import { App, type AppProps } from './app/App';
import './app/styles.css';

const dataEl = document.getElementById('__DATALEXICON__');
const root = document.getElementById('root');
if (!dataEl || !root) throw new Error('[datalexicon] missing SSR bootstrap data or #root');
const props = JSON.parse(dataEl.textContent || '{}') as AppProps;

hydrateRoot(root, <App {...props} />, {
  onRecoverableError(error) {
    console.error('[datalexicon] hydration error', error);
  },
});
