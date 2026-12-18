import { COMPANY, buildMailtoUrl, buildWhatsAppUrl } from '../data/company';
import { GRADES, ORDER_TYPES, getGradeById, type GradeId } from '../data/grades';
import { store } from '../state/store';
import { popup } from './GlobalPopup';

interface RfqPayload {
  name: string;
  companyCountry: string;
  contact: string;
  gradeId: GradeId;
  orderType: string;
  destinationPort: string;
}

function isValidContact(value: string): boolean {
  const trimmed = value.trim();
  const emailLike = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  const phoneDigits = trimmed.replace(/[^\d]/g, '');
  const phoneLike = phoneDigits.length >= 7 && /^[+\d\s()-]+$/.test(trimmed);
  return emailLike || phoneLike;
}

function formatRfqMessage(payload: RfqPayload): string {
  const grade = getGradeById(payload.gradeId);
  return [
    `${COMPANY.brandName} | FOB Quotation / Sample Request`,
    `Name: ${payload.name}`,
    `Company & Country: ${payload.companyCountry}`,
    `Email / WhatsApp: ${payload.contact}`,
    `Grade: ${grade.title} (HS ${grade.specs.hsCode})`,
    `Order Type: ${payload.orderType}`,
    `Destination Port: ${payload.destinationPort}`,
  ].join('\n');
}

export function createRfqForm(): HTMLElement {
  const section = document.createElement('section');
  section.id = 'rfq';
  section.className = 'section-block';
  section.setAttribute('aria-labelledby', 'rfq-heading');

  const gradeOptions = GRADES.map(
    (g) => `<option value="${g.id}">${g.title} (HS ${g.specs.hsCode})</option>`
  ).join('');

  const orderTypeOptions = ORDER_TYPES.map(
    (orderType) => `<option value="${orderType}">${orderType}</option>`
  ).join('');

  section.innerHTML = `
    <div class="section-inner">
      <div class="rfq-grid">
        <div>
          <p class="section-kicker">Direct Trade Desk</p>
          <h2 id="rfq-heading" class="section-heading">RFQ &amp; Sample Request</h2>
          <p class="rfq-note">
            Submit required grade, order volume, and destination port to prepare an FOB or CIF quotation dispatch with ${COMPANY.brandName}.
          </p>
        </div>

        <form id="rfq-form" class="rfq-form" novalidate>
          <div class="form-field">
            <label class="form-label" for="rfq-name">Name</label>
            <input
              id="rfq-name"
              name="name"
              type="text"
              class="form-input"
              placeholder="Your Name"
              autocomplete="name"
              required
            />
          </div>

          <div class="form-field">
            <label class="form-label" for="rfq-company">Company &amp; Country</label>
            <input
              id="rfq-company"
              name="companyCountry"
              type="text"
              class="form-input"
              placeholder="Company Name, Country"
              autocomplete="organization"
              required
            />
          </div>

          <div class="form-field">
            <label class="form-label" for="rfq-contact">Email or WhatsApp</label>
            <input
              id="rfq-contact"
              name="contact"
              type="text"
              class="form-input"
              placeholder="email@company.com or +91..."
              autocomplete="email"
              required
            />
          </div>

          <div class="form-field">
            <label class="form-label" for="rfq-grade">Grade Selection</label>
            <select id="rfq-grade" name="gradeId" class="form-select" required>
              ${gradeOptions}
            </select>
          </div>

          <div class="form-field">
            <label class="form-label" for="rfq-order-type">Order Type</label>
            <select id="rfq-order-type" name="orderType" class="form-select" required>
              ${orderTypeOptions}
            </select>
          </div>

          <div class="form-field">
            <label class="form-label" for="rfq-port">Destination Port</label>
            <input
              id="rfq-port"
              name="destinationPort"
              type="text"
              class="form-input"
              placeholder="e.g., Nhava Sheva, Chattogram, Jebel Ali"
              required
            />
          </div>

          <div class="rfq-submit-row">
            <button type="submit" class="btn-primary" data-rfq-submit>
              Request FOB Quote
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  const form = section.querySelector<HTMLFormElement>('#rfq-form')!;
  const nameInput = section.querySelector<HTMLInputElement>('#rfq-name')!;
  const companyInput = section.querySelector<HTMLInputElement>('#rfq-company')!;
  const contactInput = section.querySelector<HTMLInputElement>('#rfq-contact')!;
  const gradeSelect = section.querySelector<HTMLSelectElement>('#rfq-grade')!;
  const orderTypeSelect = section.querySelector<HTMLSelectElement>('#rfq-order-type')!;
  const portInput = section.querySelector<HTMLInputElement>('#rfq-port')!;
  const submitBtn = section.querySelector<HTMLButtonElement>('[data-rfq-submit]')!;

  gradeSelect.value = store.getActiveGradeId();
  store.subscribe((gradeId) => {
    if (gradeSelect.value !== gradeId) {
      gradeSelect.value = gradeId;
    }
  });

  gradeSelect.addEventListener('change', () => {
    store.setGradeById(gradeSelect.value as GradeId);
  });

  const setLoading = (isLoading: boolean): void => {
    submitBtn.disabled = isLoading;
    submitBtn.setAttribute('aria-busy', String(isLoading));
    submitBtn.textContent = isLoading ? 'Sending quotation request...' : 'Request FOB Quote';
  };

  const dispatchRfq = async (payload: RfqPayload): Promise<void> => {
    const endpoint = import.meta.env.VITE_RFQ_ENDPOINT as string | undefined;
    const messageBody = formatRfqMessage(payload);
    const waUrl = buildWhatsAppUrl(messageBody);
    const mailUrl = buildMailtoUrl(
      `RFQ: ${getGradeById(payload.gradeId).title} (${payload.orderType}) - ${payload.destinationPort}`,
      messageBody
    );

    setLoading(true);
    try {
      if (endpoint && endpoint.trim().length > 0) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        if (!navigator.onLine) {
          throw new Error('Offline');
        }
      }

      form.reset();
      gradeSelect.value = store.getActiveGradeId();

      popup.showAlert({
        kind: 'success',
        title: 'Quotation request prepared',
        message: `Send your ${getGradeById(payload.gradeId).title} inquiry directly via WhatsApp or Email for immediate FOB pricing.`,
        actions: [
          {
            label: 'Send via WhatsApp',
            variant: 'primary',
            href: waUrl,
            external: true,
          },
          {
            label: 'Send via Email',
            variant: 'secondary',
            href: mailUrl,
          },
          {
            label: 'Close',
            variant: 'secondary',
            onClick: () => popup.close(),
          },
        ],
        returnFocusEl: submitBtn,
      });
    } catch {
      popup.showAlert({
        kind: 'error',
        title: 'Connection failed',
        message: 'Send directly via WhatsApp or Email instead, or retry submission.',
        actions: [
          {
            label: 'Send via WhatsApp',
            variant: 'primary',
            href: waUrl,
            external: true,
          },
          {
            label: 'Retry',
            variant: 'secondary',
            onClick: () => {
              popup.close(true);
              void dispatchRfq(payload);
            },
          },
          {
            label: 'Send via Email',
            variant: 'secondary',
            href: mailUrl,
          },
        ],
        returnFocusEl: submitBtn,
      });
    } finally {
      setLoading(false);
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submitBtn.disabled) return;

    const name = nameInput.value.trim();
    const companyCountry = companyInput.value.trim();
    const contact = contactInput.value.trim();
    const gradeId = gradeSelect.value as GradeId;
    const orderType = orderTypeSelect.value;
    const destinationPort = portInput.value.trim();

    if (!name) {
      popup.showAlert({
        kind: 'warning',
        title: 'Name is required',
        message: 'Enter your contact name before requesting an FOB quotation.',
        actions: [{ label: 'Fix Name', variant: 'primary', onClick: () => popup.close() }],
        returnFocusEl: nameInput,
      });
      return;
    }

    if (!companyCountry) {
      popup.showAlert({
        kind: 'warning',
        title: 'Company & Country is required',
        message: 'Provide your importing company name and country.',
        actions: [{ label: 'Fix Company', variant: 'primary', onClick: () => popup.close() }],
        returnFocusEl: companyInput,
      });
      return;
    }

    if (!contact || !isValidContact(contact)) {
      popup.showAlert({
        kind: 'warning',
        title: 'Valid Email or WhatsApp is required',
        message: 'Enter a business email address or international WhatsApp number (e.g., +91...).',
        actions: [{ label: 'Fix Contact', variant: 'primary', onClick: () => popup.close() }],
        returnFocusEl: contactInput,
      });
      return;
    }

    if (!gradeId) {
      popup.showAlert({
        kind: 'warning',
        title: 'Grade selection is required',
        message: 'Select Split 80-85%, Split 90-95%, or Whole Dried.',
        actions: [{ label: 'Select Grade', variant: 'primary', onClick: () => popup.close() }],
        returnFocusEl: gradeSelect,
      });
      return;
    }

    if (!orderType) {
      popup.showAlert({
        kind: 'warning',
        title: 'Order type is required',
        message: 'Choose 1-2 kg Sample, Trial Shipment, or 1x20ft Container (18 MT).',
        actions: [{ label: 'Select Order Type', variant: 'primary', onClick: () => popup.close() }],
        returnFocusEl: orderTypeSelect,
      });
      return;
    }

    if (!destinationPort) {
      popup.showAlert({
        kind: 'warning',
        title: 'Destination port is required',
        message: 'Specify your target port (e.g., Nhava Sheva, Chattogram, Jebel Ali).',
        actions: [{ label: 'Fix Port', variant: 'primary', onClick: () => popup.close() }],
        returnFocusEl: portInput,
      });
      return;
    }

    void dispatchRfq({
      name,
      companyCountry,
      contact,
      gradeId,
      orderType,
      destinationPort,
    });
  });

  return section;
}
