import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const INTERACTIVE_SELECTOR = [
  'button:not([disabled])',
  'a.nav-link',
  'a.nav-cta',
  'a.brand-mark',
  'a.btn-primary',
  'a.btn-secondary',
  'a.quick-anchor-link',
  'a.rail-link',
  '.carousel-frame-btn',
].join(', ');

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function triggerTactilePop(el: HTMLElement): void {
  if (prefersReducedMotion()) return;
  if (el instanceof HTMLButtonElement && el.disabled) return;

  const tl = gsap.timeline({ overwrite: 'auto' });
  tl.to(el, {
    scale: 1.03,
    duration: 0.11,
    ease: 'power2.out',
  }).to(el, {
    scale: 1,
    duration: 0.24,
    ease: 'back.out(2.8)',
    clearProps: 'transform',
  });
}

export function initTactileInteractions(): () => void {
  let pressedEl: HTMLElement | null = null;

  const onPointerDown = (event: PointerEvent): void => {
    if (prefersReducedMotion()) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const interactive = target.closest<HTMLElement>(INTERACTIVE_SELECTOR);
    if (!interactive) return;
    if (interactive instanceof HTMLButtonElement && interactive.disabled) return;

    pressedEl = interactive;
    gsap.to(interactive, {
      scale: 0.94,
      duration: 0.09,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const releasePressed = (pop: boolean): void => {
    if (!pressedEl) return;
    const el = pressedEl;
    pressedEl = null;

    if (prefersReducedMotion()) {
      gsap.set(el, { clearProps: 'transform' });
      return;
    }

    if (pop) {
      triggerTactilePop(el);
    } else {
      gsap.to(el, {
        scale: 1,
        duration: 0.18,
        ease: 'power2.out',
        overwrite: 'auto',
        clearProps: 'transform',
      });
    }
  };

  const onPointerUp = (): void => releasePressed(true);
  const onPointerCancel = (): void => releasePressed(false);

  const onKeyDown = (event: KeyboardEvent): void => {
    if (prefersReducedMotion()) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const interactive = target.closest<HTMLElement>(INTERACTIVE_SELECTOR);
    if (!interactive) return;

    const tl = gsap.timeline({ overwrite: 'auto' });
    tl.to(interactive, { scale: 0.94, duration: 0.09, ease: 'power2.out' })
      .to(interactive, { scale: 1.03, duration: 0.11, ease: 'power2.out' })
      .to(interactive, {
        scale: 1,
        duration: 0.24,
        ease: 'back.out(2.8)',
        clearProps: 'transform',
      });
  };

  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerCancel, { passive: true });
  document.addEventListener('keydown', onKeyDown);

  return () => {
    document.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    document.removeEventListener('keydown', onKeyDown);
  };
}

export function initScrollChoreography(container: HTMLElement): () => void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const sections = Array.from(
      container.querySelectorAll<HTMLElement>('#grades, #specs, #inspection, #origin, #rfq')
    );

    const getTargets = (section: HTMLElement): HTMLElement[] => {
      const inner = Array.from(
        section.querySelectorAll<HTMLElement>(
          ':scope > .section-inner, :scope > .hero-stage, :scope > .hero-bottom-bar, :scope > .origin-banner-shell'
        )
      );
      return inner.length > 0 ? inner : [section];
    };

    const activate = (section: HTMLElement): void => {
      section.dataset.scrollState = 'active';
      gsap.to(getTargets(section), {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.52,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    const dim = (section: HTMLElement, yOffset: number): void => {
      section.dataset.scrollState = 'dimmed';
      gsap.to(getTargets(section), {
        opacity: 0.25,
        y: yOffset,
        scale: 0.985,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    sections.forEach((section, index) => {
      const isFirst = index === 0;
      const isLast = index === sections.length - 1;
      const targets = getTargets(section);

      if (isFirst) {
        section.dataset.scrollState = 'active';
        gsap.set(targets, { opacity: 1, y: 0, scale: 1 });
      } else {
        const rect = section.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.8 && rect.bottom > window.innerHeight * 0.2;
        section.dataset.scrollState = inView ? 'active' : 'dimmed';
        gsap.set(
          targets,
          inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0.25, y: 20, scale: 0.985 }
        );
      }

      ScrollTrigger.create({
        trigger: section,
        start: isFirst ? 'top top' : 'top 78%',
        end: isLast ? 'bottom top' : 'bottom 22%',
        onEnter: () => activate(section),
        onEnterBack: () => activate(section),
        onLeave: () => {
          if (!isLast) {
            dim(section, -12);
          }
        },
        onLeaveBack: () => {
          if (!isFirst) {
            dim(section, 18);
          }
        },
      });
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    const sections = container.querySelectorAll<HTMLElement>(
      '#grades, #specs, #inspection, #origin, #rfq'
    );
    gsap.set(sections, { opacity: 1, y: 0, scale: 1, clearProps: 'transform,opacity' });
  });

  return () => {
    mm.revert();
  };
}
