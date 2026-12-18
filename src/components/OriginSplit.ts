import { COMPANY } from '../data/company';

export function createOriginSplit(): HTMLElement {
  const section = document.createElement('section');
  section.id = 'origin';
  section.className = 'section-block section-block--soft';
  section.setAttribute('aria-labelledby', 'origin-heading');

  section.innerHTML = `
    <div class="origin-banner-shell">
      <div class="origin-banner" data-origin-banner>
        <img
          class="origin-banner-img"
          src="./images/origin-banner.webp"
          alt="Indonesian container port loading terminal for export shipments"
          width="1920"
          height="1080"
          loading="lazy"
          data-banner-img
        />
        <div class="origin-banner-overlay">
          <div class="origin-title-plate">
            <p class="section-kicker">Indonesian Export Origin</p>
            <h2 id="origin-heading" class="origin-banner-title">${COMPANY.brandName}</h2>
          </div>
        </div>
      </div>
    </div>

    <div class="section-inner origin-inner">
      <div class="origin-grid">
        <div>
          <p class="section-kicker">Supply Chain &amp; Grading Operations</p>
          <h3 class="section-heading">Direct Sourcing to Container Loading</h3>
          <p class="origin-copy">${COMPANY.originSummary}</p>
        </div>

        <figure class="origin-facility-figure">
          <div class="origin-facility-frame" data-warehouse-frame>
            <img
              class="origin-facility-img"
              src="./images/origin-warehouse.webp"
              alt="Areca nut sorting and drying warehouse facility"
              width="1400"
              height="1050"
              loading="lazy"
              data-warehouse-img
            />
          </div>

          <figcaption>
            <dl class="origin-meta-list">
              <div class="origin-meta-item">
                <dt>Company Name</dt>
                <dd>${COMPANY.brandName}</dd>
              </div>
              <div class="origin-meta-item">
                <dt>Warehouse Location</dt>
                <dd>${COMPANY.warehouseAddress}</dd>
              </div>
              <div class="origin-meta-item">
                <dt>Phone / WhatsApp</dt>
                <dd>${COMPANY.whatsappDisplay}</dd>
              </div>
              <div class="origin-meta-item">
                <dt>Port of Loading</dt>
                <dd>${COMPANY.portOfLoading}</dd>
              </div>
            </dl>
          </figcaption>
        </figure>
      </div>
    </div>
  `;

  const bannerImg = section.querySelector<HTMLImageElement>('[data-banner-img]');
  const bannerWrap = section.querySelector<HTMLElement>('[data-origin-banner]');
  if (bannerImg && bannerWrap) {
    bannerImg.addEventListener('error', () => {
      bannerImg.remove();
      const placeholder = document.createElement('div');
      placeholder.className = 'asset-placeholder';
      placeholder.textContent = '[REAL PHOTO REQUIRED: Port Export Banner]';
      bannerWrap.prepend(placeholder);
    });
  }

  const warehouseImg = section.querySelector<HTMLImageElement>('[data-warehouse-img]');
  const warehouseFrame = section.querySelector<HTMLElement>('[data-warehouse-frame]');
  if (warehouseImg && warehouseFrame) {
    warehouseImg.addEventListener('error', () => {
      warehouseFrame.innerHTML =
        '<div class="asset-placeholder">[REAL PHOTO REQUIRED: Sorting Warehouse]</div>';
    });
  }

  return section;
}
