import gsap from 'gsap';
import { INSPECTION_SLIDES } from '../data/inspection';
import { ICONS } from '../utils/icons';
import { prefersReducedMotion } from '../utils/motion';
import { popup } from './GlobalPopup';

export function createInspectionCarousel(): HTMLElement {
  const section = document.createElement('section');
  section.id = 'inspection';
  section.className = 'section-block';
  section.tabIndex = 0;
  section.setAttribute('aria-labelledby', 'inspection-heading');

  section.innerHTML = `
    <div class="section-inner">
      <div class="carousel-header">
        <div>
          <p class="section-kicker">Quality Control Verification</p>
          <h2 id="inspection-heading" class="section-heading">Macro QC Inspection</h2>
        </div>

        <div class="carousel-toolbar">
          <span class="carousel-counter mono-figure" data-qc-counter>01 / 04</span>
          <button
            type="button"
            class="icon-square-btn"
            data-qc-prev
            aria-label="Previous QC inspection frame"
          >
            ${ICONS.arrowLeft}
          </button>
          <button
            type="button"
            class="icon-square-btn"
            data-qc-next
            aria-label="Next QC inspection frame"
          >
            ${ICONS.arrowRight}
          </button>
        </div>
      </div>

      <div class="carousel-viewport" data-qc-viewport></div>
    </div>
  `;

  const counterEl = section.querySelector<HTMLElement>('[data-qc-counter]')!;
  const viewportEl = section.querySelector<HTMLElement>('[data-qc-viewport]')!;
  const prevBtn = section.querySelector<HTMLButtonElement>('[data-qc-prev]')!;
  const nextBtn = section.querySelector<HTMLButtonElement>('[data-qc-next]')!;

  let activeIndex = 0;

  const openLightbox = (): void => {
    popup.showLightbox(INSPECTION_SLIDES, activeIndex, (nextIdx) => {
      activeIndex = nextIdx;
      render(false, 1);
    });
  };

  const buildImageOrPlaceholder = (
    container: HTMLElement,
    slide: (typeof INSPECTION_SLIDES)[number]
  ): void => {
    if (!slide.imageSrc) {
      container.innerHTML = `<div class="asset-placeholder">${slide.placeholderLabel}</div>`;
      return;
    }

    const img = document.createElement('img');
    img.className = 'carousel-img';
    img.src = slide.imageSrc;
    img.alt = slide.imageAlt;
    img.width = slide.width;
    img.height = slide.height;
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      container.innerHTML = `<div class="asset-placeholder">${slide.placeholderLabel}</div>`;
    });
    container.appendChild(img);
  };

  const render = (animate: boolean, direction: 1 | -1): void => {
    const total = INSPECTION_SLIDES.length;
    if (total === 0) {
      viewportEl.innerHTML =
        '<div class="asset-placeholder">[REAL PHOTO REQUIRED: Cut Test]</div>';
      counterEl.textContent = '00 / 00';
      return;
    }

    const prevIndex = (activeIndex - 1 + total) % total;
    const nextIndex = (activeIndex + 1) % total;
    const currentSlide = INSPECTION_SLIDES[activeIndex];

    counterEl.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    viewportEl.innerHTML = '';

    // Left peeking frame
    const leftFrame = document.createElement('div');
    leftFrame.className = 'carousel-frame carousel-frame--peek';
    const leftBtn = document.createElement('button');
    leftBtn.type = 'button';
    leftBtn.className = 'carousel-frame-btn';
    leftBtn.setAttribute('aria-label', `View ${INSPECTION_SLIDES[prevIndex].label}`);
    buildImageOrPlaceholder(leftBtn, INSPECTION_SLIDES[prevIndex]);
    leftBtn.addEventListener('click', () => step(-1));
    leftFrame.appendChild(leftBtn);

    // Center active frame
    const centerFrame = document.createElement('div');
    centerFrame.className = 'carousel-frame carousel-frame--active';
    const centerBtn = document.createElement('button');
    centerBtn.type = 'button';
    centerBtn.className = 'carousel-frame-btn';
    centerBtn.setAttribute('aria-label', `Inspect ${currentSlide.label} at full resolution`);
    buildImageOrPlaceholder(centerBtn, currentSlide);
    centerBtn.addEventListener('click', openLightbox);
    centerFrame.appendChild(centerBtn);

    // Right peeking frame
    const rightFrame = document.createElement('div');
    rightFrame.className = 'carousel-frame carousel-frame--peek';
    const rightBtn = document.createElement('button');
    rightBtn.type = 'button';
    rightBtn.className = 'carousel-frame-btn';
    rightBtn.setAttribute('aria-label', `View ${INSPECTION_SLIDES[nextIndex].label}`);
    buildImageOrPlaceholder(rightBtn, INSPECTION_SLIDES[nextIndex]);
    rightBtn.addEventListener('click', () => step(1));
    rightFrame.appendChild(rightBtn);

    viewportEl.append(leftFrame, centerFrame, rightFrame);

    if (animate && !prefersReducedMotion()) {
      gsap.fromTo(
        centerFrame,
        { opacity: 0.25, x: direction * 28, scale: 0.97 },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 0.38,
          ease: 'back.out(1.2)',
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        }
      );
    }
  };

  const step = (delta: number): void => {
    const total = INSPECTION_SLIDES.length;
    if (total === 0) return;
    activeIndex = (activeIndex + delta + total) % total;
    render(true, delta >= 0 ? 1 : -1);
  };

  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  section.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  });

  render(false, 1);
  return section;
}
