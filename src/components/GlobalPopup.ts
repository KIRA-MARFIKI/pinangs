import gsap from 'gsap';
import type { InspectionSlide } from '../data/inspection';
import { ICONS } from '../utils/icons';
import { prefersReducedMotion } from '../utils/motion';

export type PopupStatusKind = 'success' | 'warning' | 'error';

export interface PopupAction {
  label: string;
  variant?: 'primary' | 'secondary';
  href?: string;
  external?: boolean;
  onClick?: () => void;
}

export interface AlertPopupOptions {
  kind: PopupStatusKind;
  title: string;
  message: string;
  actions?: PopupAction[];
  returnFocusEl?: HTMLElement | null;
}

interface LightboxState {
  slides: readonly InspectionSlide[];
  index: number;
  onIndexChange?: (index: number) => void;
}

class GlobalPopupController {
  private root: HTMLElement | null = null;
  private previousFocus: HTMLElement | null = null;
  private returnFocusOverride: HTMLElement | null = null;
  private lightboxState: LightboxState | null = null;
  private activePanel: HTMLElement | null = null;
  private activeBackdrop: HTMLElement | null = null;
  private closeTween: gsap.core.Timeline | null = null;

  init(rootEl: HTMLElement): void {
    this.root = rootEl;
    document.addEventListener('keydown', this.handleKeydown);
  }

  showAlert(options: AlertPopupOptions): void {
    if (!this.root) return;
    this.cancelPendingClose();
    this.lightboxState = null;
    this.captureFocus(options.returnFocusEl ?? null);

    const iconMarkup =
      options.kind === 'success'
        ? ICONS.check
        : options.kind === 'warning'
          ? ICONS.warning
          : ICONS.cross;

    const iconClass =
      options.kind === 'success'
        ? 'popup-status-icon'
        : 'popup-status-icon popup-status-icon--neutral';

    const actions: PopupAction[] =
      options.actions && options.actions.length > 0
        ? options.actions
        : [{ label: 'Close', variant: 'primary', onClick: () => this.close() }];

    this.root.innerHTML = '';

    const backdrop = document.createElement('div');
    backdrop.className = 'popup-backdrop';
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        this.close();
      }
    });

    const panel = document.createElement('div');
    panel.className = 'popup-panel';
    panel.setAttribute('role', 'alertdialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'popup-title');
    panel.setAttribute('aria-describedby', 'popup-message');
    panel.tabIndex = -1;

    const topRow = document.createElement('div');
    topRow.className = 'popup-top-row';

    const iconBox = document.createElement('div');
    iconBox.className = iconClass;
    iconBox.innerHTML = iconMarkup;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'popup-close-btn';
    closeBtn.setAttribute('aria-label', 'Close notification');
    closeBtn.innerHTML = ICONS.cross;
    closeBtn.addEventListener('click', () => this.close());

    topRow.append(iconBox, closeBtn);

    const titleEl = document.createElement('h2');
    titleEl.id = 'popup-title';
    titleEl.className = 'popup-title';
    titleEl.textContent = options.title;

    const messageEl = document.createElement('p');
    messageEl.id = 'popup-message';
    messageEl.className = 'popup-message';
    messageEl.textContent = options.message;

    const actionsRow = document.createElement('div');
    actionsRow.className = 'popup-actions';

    actions.forEach((action) => {
      const className = action.variant === 'secondary' ? 'btn-secondary' : 'btn-primary';
      if (action.href) {
        const link = document.createElement('a');
        link.className = className;
        link.href = action.href;
        link.textContent = action.label;
        if (action.external) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        actionsRow.appendChild(link);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = className;
        btn.textContent = action.label;
        btn.addEventListener('click', () => {
          if (action.onClick) {
            action.onClick();
          } else {
            this.close();
          }
        });
        actionsRow.appendChild(btn);
      }
    });

    panel.append(topRow, titleEl, messageEl, actionsRow);
    backdrop.appendChild(panel);
    this.root.appendChild(backdrop);

    this.activeBackdrop = backdrop;
    this.activePanel = panel;
    document.body.classList.add('popup-open');
    this.animateOpen(backdrop, panel);
    closeBtn.focus();
  }

  showLightbox(
    slides: readonly InspectionSlide[],
    initialIndex: number,
    onIndexChange?: (index: number) => void
  ): void {
    if (!this.root || slides.length === 0) return;
    this.cancelPendingClose();
    this.captureFocus(null);
    this.lightboxState = {
      slides,
      index: ((initialIndex % slides.length) + slides.length) % slides.length,
      onIndexChange,
    };
    this.renderLightbox(true);
  }

  close(immediate = false): void {
    if (!this.root || !this.activePanel) return;

    const finishClose = (): void => {
      if (!this.root) return;
      this.closeTween = null;
      this.root.innerHTML = '';
      this.activePanel = null;
      this.activeBackdrop = null;
      this.lightboxState = null;
      document.body.classList.remove('popup-open');

      const target = this.returnFocusOverride ?? this.previousFocus;
      this.returnFocusOverride = null;
      this.previousFocus = null;

      if (target && typeof target.focus === 'function' && document.contains(target)) {
        target.focus();
      }
    };

    if (immediate || prefersReducedMotion() || !this.activeBackdrop) {
      finishClose();
      return;
    }

    if (this.closeTween) {
      return;
    }

    this.closeTween = gsap
      .timeline({ onComplete: finishClose })
      .to(this.activePanel, {
        scale: 0.94,
        opacity: 0,
        duration: 0.15,
        ease: 'power2.in',
      })
      .to(
        this.activeBackdrop,
        {
          opacity: 0,
          duration: 0.15,
          ease: 'power2.in',
        },
        0
      );
  }

  private cancelPendingClose(): void {
    if (this.closeTween) {
      this.closeTween.kill();
      this.closeTween = null;
    }
  }

  private animateOpen(backdrop: HTMLElement, panel: HTMLElement): void {
    if (prefersReducedMotion()) return;
    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' });
    gsap.fromTo(
      panel,
      { opacity: 0, scale: 0.92, y: 8 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.32,
        ease: 'back.out(1.8)',
        clearProps: 'transform,opacity',
      }
    );
  }

  private renderLightbox(animateEntry: boolean): void {
    if (!this.root || !this.lightboxState) return;
    const { slides, index } = this.lightboxState;
    const slide = slides[index];
    const total = slides.length;

    this.root.innerHTML = '';

    const backdrop = document.createElement('div');
    backdrop.className = 'popup-backdrop';
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        this.close();
      }
    });

    const panel = document.createElement('div');
    panel.className = 'popup-panel popup-panel--lightbox';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'lightbox-title');
    panel.setAttribute('aria-describedby', 'lightbox-caption');
    panel.tabIndex = -1;

    const topRow = document.createElement('div');
    topRow.className = 'popup-top-row';

    const titleWrap = document.createElement('div');
    const kicker = document.createElement('p');
    kicker.className = 'section-kicker';
    kicker.innerHTML = `QC Inspection <span class="mono-figure">${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>`;

    const titleEl = document.createElement('h2');
    titleEl.id = 'lightbox-title';
    titleEl.className = 'popup-title';
    titleEl.textContent = slide.label;

    titleWrap.append(kicker, titleEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'popup-close-btn';
    closeBtn.setAttribute('aria-label', 'Close image inspection');
    closeBtn.innerHTML = ICONS.cross;
    closeBtn.addEventListener('click', () => this.close());

    topRow.append(titleWrap, closeBtn);

    const figure = document.createElement('figure');
    figure.className = 'lightbox-figure';

    const frame = document.createElement('div');
    frame.className = 'lightbox-image-frame';

    if (slide.imageSrc) {
      const img = document.createElement('img');
      img.className = 'lightbox-img';
      img.src = slide.imageSrc;
      img.alt = slide.imageAlt;
      img.width = slide.width;
      img.height = slide.height;
      img.addEventListener('error', () => {
        frame.innerHTML = `<div class="asset-placeholder">${slide.placeholderLabel}</div>`;
      });
      frame.appendChild(img);
    } else {
      frame.innerHTML = `<div class="asset-placeholder">${slide.placeholderLabel}</div>`;
    }

    const footer = document.createElement('div');
    footer.className = 'lightbox-footer';

    const caption = document.createElement('figcaption');
    caption.id = 'lightbox-caption';
    caption.className = 'popup-message';
    caption.textContent = slide.caption;

    const navGroup = document.createElement('div');
    navGroup.className = 'lightbox-nav-group';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'icon-square-btn';
    prevBtn.setAttribute('aria-label', 'Previous inspection photo');
    prevBtn.innerHTML = ICONS.arrowLeft;
    prevBtn.addEventListener('click', () => this.stepLightbox(-1));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'icon-square-btn';
    nextBtn.setAttribute('aria-label', 'Next inspection photo');
    nextBtn.innerHTML = ICONS.arrowRight;
    nextBtn.addEventListener('click', () => this.stepLightbox(1));

    navGroup.append(prevBtn, nextBtn);
    footer.append(caption, navGroup);
    figure.append(frame, footer);

    panel.append(topRow, figure);
    backdrop.appendChild(panel);
    this.root.appendChild(backdrop);

    this.activeBackdrop = backdrop;
    this.activePanel = panel;
    document.body.classList.add('popup-open');
    if (animateEntry) {
      this.animateOpen(backdrop, panel);
    } else if (!prefersReducedMotion()) {
      gsap.fromTo(
        frame,
        { opacity: 0.35, scale: 0.98 },
        { opacity: 1, scale: 1, duration: 0.26, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }
    closeBtn.focus();
  }

  private stepLightbox(delta: number): void {
    if (!this.lightboxState) return;
    const total = this.lightboxState.slides.length;
    this.lightboxState.index = (this.lightboxState.index + delta + total) % total;
    if (this.lightboxState.onIndexChange) {
      this.lightboxState.onIndexChange(this.lightboxState.index);
    }
    this.renderLightbox(false);
  }

  private captureFocus(returnFocusEl: HTMLElement | null): void {
    if (!this.activePanel) {
      const current = document.activeElement;
      this.previousFocus = current instanceof HTMLElement ? current : null;
    }
    this.returnFocusOverride = returnFocusEl;
  }

  private handleKeydown = (event: KeyboardEvent): void => {
    if (!this.activePanel) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }

    if (this.lightboxState && event.key === 'ArrowLeft') {
      event.preventDefault();
      this.stepLightbox(-1);
      return;
    }

    if (this.lightboxState && event.key === 'ArrowRight') {
      event.preventDefault();
      this.stepLightbox(1);
      return;
    }

    if (event.key === 'Tab') {
      const focusable = this.activePanel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };
}

export const popup = new GlobalPopupController();
