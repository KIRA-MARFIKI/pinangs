import { COMPANY, buildMailtoUrl, buildWhatsAppUrl } from '../data/company';
import { ICONS } from '../utils/icons';

export function createNavigation(): DocumentFragment {
  const fragment = document.createDocumentFragment();

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <a class="brand-mark" href="#grades" aria-label="${COMPANY.brandName} home">
      <img
        class="brand-logo-img"
        src="${COMPANY.logoSrc}"
        alt="${COMPANY.logoAlt}"
        width="${COMPANY.logoWidth}"
        height="${COMPANY.logoHeight}"
        decoding="sync"
      />
    </a>
    <nav class="site-nav" aria-label="Primary sections">
      <div class="site-nav-links">
        <a class="nav-link" href="#grades">Grades</a>
        <a class="nav-link" href="#specs">Specs</a>
        <a class="nav-link" href="#inspection">Inspection</a>
        <a class="nav-link" href="#origin">Origin</a>
      </div>
      <a class="nav-cta" href="#rfq" data-scroll-rfq>Request Quote</a>
      <button
        type="button"
        class="nav-menu-toggle"
        aria-label="Open section navigation"
        aria-expanded="false"
        aria-controls="mobile-nav-drawer"
      >
        ${ICONS.menu}
      </button>
    </nav>
  `;

  const drawer = document.createElement('nav');
  drawer.id = 'mobile-nav-drawer';
  drawer.className = 'mobile-drawer';
  drawer.setAttribute('aria-label', 'Mobile section navigation');
  drawer.innerHTML = `
    <div class="mobile-drawer-list">
      <a class="nav-link" href="#grades">Grades</a>
      <a class="nav-link" href="#specs">Specs</a>
      <a class="nav-link" href="#inspection">Inspection</a>
      <a class="nav-link" href="#origin">Origin</a>
    </div>
  `;

  const menuToggle = header.querySelector<HTMLButtonElement>('.nav-menu-toggle');

  const closeDrawer = (): void => {
    drawer.classList.remove('is-open');
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open section navigation');
      menuToggle.innerHTML = ICONS.menu;
    }
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const nextOpen = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', nextOpen);
      menuToggle.setAttribute('aria-expanded', String(nextOpen));
      menuToggle.setAttribute(
        'aria-label',
        nextOpen ? 'Close section navigation' : 'Open section navigation'
      );
      menuToggle.innerHTML = nextOpen ? ICONS.cross : ICONS.menu;
    });
  }

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
      menuToggle?.focus();
    }
  });

  const waHref = buildWhatsAppUrl(
    `Hello ${COMPANY.brandName}, I would like to request an FOB quotation for Indonesian Areca Nut (HS 0802.80.00).`
  );
  const mailHref = buildMailtoUrl(
    `FOB Quotation Inquiry - Areca Nut (HS 0802.80.00)`,
    `Hello ${COMPANY.brandName},\n\nPlease share your latest FOB quotation and sample terms.\n`
  );

  const rail = document.createElement('aside');
  rail.className = 'contact-rail';
  rail.setAttribute('aria-label', 'Direct trade contact');
  rail.innerHTML = `
    <a
      class="rail-link"
      href="${waHref}"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Direct WhatsApp"
      title="WhatsApp: ${COMPANY.whatsappDisplay}"
    >
      ${ICONS.whatsapp}
      <span class="rail-label">WhatsApp</span>
    </a>
    <a
      class="rail-link"
      href="${mailHref}"
      aria-label="Direct Email"
      title="Email: ${COMPANY.email}"
    >
      ${ICONS.email}
      <span class="rail-label">Email</span>
    </a>
    <a
      class="rail-link"
      href="${COMPANY.linkedinUrl}"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="LinkedIn Company Profile"
      title="LinkedIn"
    >
      ${ICONS.linkedin}
      <span class="rail-label">LinkedIn</span>
    </a>
  `;

  fragment.append(header, drawer, rail);
  return fragment;
}
