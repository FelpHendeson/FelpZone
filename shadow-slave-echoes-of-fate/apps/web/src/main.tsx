import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './styles.css';
import './f41.css';
import './mobile-combat.css';
import './f43.css';
import './test-field.css';
import './hud-layout.css';
import './passage.css';
import './f5.css';
import './f52.css';
import './creation.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
