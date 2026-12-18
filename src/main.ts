import './styles/tokens.css';
import './styles/reset.css';
import './styles/layout.css';
import './styles/components.css';

import { popup } from './components/GlobalPopup';
import { createGradeHero } from './components/GradeHero';
import { createInspectionCarousel } from './components/InspectionCarousel';
import { createNavigation } from './components/Navigation';
import { createOriginSplit } from './components/OriginSplit';
import { createRfqForm } from './components/RfqForm';
import { createSpecSheet } from './components/SpecSheet';
import { initScrollChoreography, initTactileInteractions } from './utils/motion';

const appRoot = document.getElementById('app');
const popupRoot = document.getElementById('popup-root');

if (popupRoot) {
  popup.init(popupRoot);
}

let cleanupScroll: (() => void) | null = null;
let cleanupTactile: (() => void) | null = null;

if (appRoot) {
  appRoot.appendChild(createNavigation());

  const main = document.createElement('main');
  main.className = 'site-main';
  main.append(
    createGradeHero(),
    createSpecSheet(),
    createInspectionCarousel(),
    createOriginSplit(),
    createRfqForm()
  );

  appRoot.appendChild(main);

  cleanupTactile = initTactileInteractions();
  cleanupScroll = initScrollChoreography(main);
}

window.addEventListener('pagehide', () => {
  cleanupScroll?.();
  cleanupTactile?.();
});
