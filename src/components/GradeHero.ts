import gsap from 'gsap';
import { GRADES } from '../data/grades';
import { store } from '../state/store';
import { ICONS } from '../utils/icons';
import { prefersReducedMotion } from '../utils/motion';

export function createGradeHero(): HTMLElement {
  const section = document.createElement('section');
  section.id = 'grades';
  section.className = 'section-block hero-section';
  section.tabIndex = 0;
  section.setAttribute('aria-label', 'Indonesian Areca Nut Grade Showcase');

  section.innerHTML = `
    <div class="sr-only" aria-live="polite" data-hero-announce></div>

    <div class="hero-stage">
      <div class="hero-visual-wrap">
        <div class="hero-watermark" aria-hidden="true" data-hero-watermark></div>
        <div class="hero-media-slot" data-hero-visual></div>
      </div>

      <div class="hero-details" data-hero-details>
        <div class="hero-meta-line">
          <span class="hero-accent-dot" aria-hidden="true"></span>
          <span class="mono-figure" data-hero-hs>HS 0802.80.00</span>
          <span class="hero-meta-divider" aria-hidden="true">/</span>
          <span class="mono-figure" data-hero-index>01 / 03</span>
        </div>

        <h1 class="hero-grade-title" data-hero-title></h1>

        <dl class="hero-facts">
          <div class="hero-fact-row">
            <dt class="hero-fact-label">Moisture Limit</dt>
            <dd class="hero-fact-value" data-fact-moisture></dd>
          </div>
          <div class="hero-fact-row">
            <dt class="hero-fact-label">Good Cut Ratio</dt>
            <dd class="hero-fact-value" data-fact-cut></dd>
          </div>
          <div class="hero-fact-row">
            <dt class="hero-fact-label">Packing Unit</dt>
            <dd class="hero-fact-value" data-fact-packing></dd>
          </div>
        </dl>

        <a class="btn-primary" href="#rfq" data-hero-cta>Request FOB Quote</a>
      </div>
    </div>

    <div class="hero-bottom-bar">
      <div class="hero-bottom-inner">
        <button
          type="button"
          class="hero-slide-nav hero-slide-nav--prev"
          data-hero-prev
          aria-label="Previous grade"
        >
          ${ICONS.arrowLeft}
          <span>Prev</span>
          <span class="hero-slide-nav-name" data-prev-label></span>
        </button>

        <div class="hero-center-controls">
          <div class="hero-dots" role="tablist" aria-label="Select areca nut grade" data-hero-dots></div>
          <div class="hero-quick-anchors" aria-label="Grade quick links">
            <a class="quick-anchor-link" href="#specs">+ Specs</a>
            <a class="quick-anchor-link" href="#inspection">+ Inspection</a>
            <a class="quick-anchor-link" href="#packing-row">+ Packing</a>
          </div>
        </div>

        <button
          type="button"
          class="hero-slide-nav hero-slide-nav--next"
          data-hero-next
          aria-label="Next grade"
        >
          <span class="hero-slide-nav-name" data-next-label></span>
          <span>Next</span>
          ${ICONS.arrowRight}
        </button>
      </div>
    </div>
  `;

  const watermarkEl = section.querySelector<HTMLElement>('[data-hero-watermark]')!;
  const announceEl = section.querySelector<HTMLElement>('[data-hero-announce]')!;
  const visualWrap = section.querySelector<HTMLElement>('[data-hero-visual]')!;
  const detailsEl = section.querySelector<HTMLElement>('[data-hero-details]')!;
  const indexEl = section.querySelector<HTMLElement>('[data-hero-index]')!;
  const titleEl = section.querySelector<HTMLElement>('[data-hero-title]')!;
  const moistureEl = section.querySelector<HTMLElement>('[data-fact-moisture]')!;
  const cutEl = section.querySelector<HTMLElement>('[data-fact-cut]')!;
  const packingEl = section.querySelector<HTMLElement>('[data-fact-packing]')!;
  const prevBtn = section.querySelector<HTMLButtonElement>('[data-hero-prev]')!;
  const nextBtn = section.querySelector<HTMLButtonElement>('[data-hero-next]')!;
  const prevLabelEl = section.querySelector<HTMLElement>('[data-prev-label]')!;
  const nextLabelEl = section.querySelector<HTMLElement>('[data-next-label]')!;
  const dotsWrap = section.querySelector<HTMLElement>('[data-hero-dots]')!;
  const ctaLink = section.querySelector<HTMLAnchorElement>('[data-hero-cta]')!;

  let activeTimeline: gsap.core.Timeline | null = null;

  GRADES.forEach((grade, idx) => {
    const dotBtn = document.createElement('button');
    dotBtn.type = 'button';
    dotBtn.className = 'hero-dot-btn';
    dotBtn.setAttribute('role', 'tab');
    dotBtn.setAttribute('aria-label', `Select ${grade.title}`);
    dotBtn.dataset.gradeIndex = String(idx);
    dotBtn.innerHTML = '<span class="hero-dot-pip" aria-hidden="true"></span>';
    dotBtn.addEventListener('click', () => store.setGradeByIndex(idx));
    dotsWrap.appendChild(dotBtn);
  });

  const applyGradeDom = (activeIndex: number): void => {
    const grade = GRADES[activeIndex];
    const total = GRADES.length;
    const prevGrade = GRADES[(activeIndex - 1 + total) % total];
    const nextGrade = GRADES[(activeIndex + 1) % total];

    watermarkEl.textContent = grade.watermark;
    indexEl.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    titleEl.textContent = grade.title;
    moistureEl.textContent = grade.heroFacts.moistureLimit;
    cutEl.textContent = grade.heroFacts.goodCutRatio;
    packingEl.textContent = grade.heroFacts.packingUnit;

    prevLabelEl.textContent = prevGrade.shortLabel;
    nextLabelEl.textContent = nextGrade.shortLabel;
    prevBtn.setAttribute('aria-label', `Previous grade: ${prevGrade.title}`);
    nextBtn.setAttribute('aria-label', `Next grade: ${nextGrade.title}`);

    visualWrap.innerHTML = '';
    if (grade.imageSrc) {
      const img = document.createElement('img');
      img.className = 'hero-image';
      img.src = grade.imageSrc;
      img.alt = grade.imageAlt;
      img.width = grade.imageWidth;
      img.height = grade.imageHeight;
      img.decoding = 'sync';
      img.setAttribute('fetchpriority', 'high');
      img.addEventListener('error', () => {
        visualWrap.innerHTML = `<div class="asset-placeholder">${grade.placeholderLabel}</div>`;
      });
      visualWrap.appendChild(img);
    } else {
      visualWrap.innerHTML = `<div class="asset-placeholder">${grade.placeholderLabel}</div>`;
    }

    dotsWrap.querySelectorAll<HTMLButtonElement>('.hero-dot-btn').forEach((btn, idx) => {
      const selected = idx === activeIndex;
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

    announceEl.textContent = `Showing grade ${grade.title}, ${grade.heroFacts.goodCutRatio}, moisture ${grade.heroFacts.moistureLimit}.`;
  };

  const renderGrade = (activeIndex: number, animate: boolean, direction: 1 | -1 = 1): void => {
    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }

    if (!animate || prefersReducedMotion()) {
      applyGradeDom(activeIndex);
      gsap.set([visualWrap, detailsEl, watermarkEl], { clearProps: 'transform,opacity' });
      return;
    }

    const tl = gsap.timeline();
    activeTimeline = tl;

    tl.to([visualWrap, detailsEl], {
      opacity: 0,
      x: -direction * 24,
      scale: 0.97,
      duration: 0.16,
      ease: 'power2.in',
      stagger: 0.03,
    })
      .to(
        watermarkEl,
        {
          opacity: 0.15,
          duration: 0.14,
          ease: 'power2.in',
        },
        0
      )
      .add(() => {
        applyGradeDom(activeIndex);
      })
      .fromTo(
        visualWrap,
        { opacity: 0, x: direction * 30, scale: 0.96 },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 0.42,
          ease: 'back.out(1.2)',
          clearProps: 'transform,opacity',
        }
      )
      .fromTo(
        detailsEl,
        { opacity: 0, x: direction * 20, y: 6 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.38,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        '-=0.34'
      )
      .to(
        watermarkEl,
        {
          opacity: 1,
          duration: 0.36,
          ease: 'power2.out',
          clearProps: 'opacity',
        },
        '-=0.38'
      );
  };

  prevBtn.addEventListener('click', () => store.stepGrade(-1));
  nextBtn.addEventListener('click', () => store.stepGrade(1));

  ctaLink.addEventListener('click', () => {
    const nameInput = document.getElementById('rfq-name');
    if (nameInput instanceof HTMLInputElement) {
      window.setTimeout(() => nameInput.focus(), 250);
    }
  });

  section.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      store.stepGrade(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      store.stepGrade(1);
    }
  });

  renderGrade(store.getActiveIndex(), false);
  store.subscribe((_gradeId, idx, dir) => renderGrade(idx, true, dir));

  return section;
}
