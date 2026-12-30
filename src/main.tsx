import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import { createRoot } from 'react-dom/client';
import Shell from './App';
import { firstLang, loadLocale } from './i18n';
import './styles.css';

const lang = firstLang();
loadLocale(lang).then((L) => createRoot(document.getElementById('root')!).render(<Shell lang0={lang} L0={L} />));
