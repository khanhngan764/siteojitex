import './styles/index.css';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { initRouter } from './lib/router.js';

/* Progressive-enhancement flag: animations are only applied when JS is on. */
document.documentElement.classList.add('js');

/* Client-side page navigation: intercept internal links, History API. */
initRouter();

createRoot(document.getElementById('root')).render(<App />);
