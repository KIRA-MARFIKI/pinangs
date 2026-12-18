import { GRADES, type GradeId } from '../data/grades';
import { store } from '../state/store';
import { copyTextToClipboard, formatSpecPlainText } from '../utils/clipboard';
import { ICONS } from '../utils/icons';
import { popup } from './GlobalPopup';

export function createSpecSheet(): HTMLElement {
  const section = document.createElement('section');
  section.id = 'specs';
  section.className = 'section-block section-block--soft';
  section.setAttribute('aria-labelledby', 'specs-heading');

  section.innerHTML = `
    <div class="section-inner">
      <div class="specs-header">
        <div>
          <p class="section-kicker">Export Specification Sheet</p>
          <h2 id="specs-heading" class="section-heading">Technical Specification Matrix</h2>
        </div>
      </div>

      <div class="specs-controls">
        <div class="grade-tablist" role="tablist" aria-label="Grade specification selector" data-spec-tabs></div>
        <button type="button" class="btn-secondary" data-copy-specs>
          ${ICONS.copy}
          <span>Copy Spec Sheet</span>
        </button>
      </div>

      <div class="spec-table-wrap" role="tabpanel" data-spec-panel>
        <table class="spec-table">
          <tbody data-spec-tbody></tbody>
        </table>
      </div>
    </div>
  `;

  const tabsContainer = section.querySelector<HTMLElement>('[data-spec-tabs]')!;
  const tbody = section.querySelector<HTMLElement>('[data-spec-tbody]')!;
  const copyBtn = section.querySelector<HTMLButtonElement>('[data-copy-specs]')!;

  GRADES.forEach((grade, idx) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'grade-tab';
    tab.id = `spec-tab-${grade.id}`;
    tab.setAttribute('role', 'tab');
    tab.dataset.gradeId = grade.id;
    tab.textContent = grade.shortLabel;
    tab.addEventListener('click', () => store.setGradeById(grade.id));
    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const nextIdx = (idx + 1) % GRADES.length;
        store.setGradeByIndex(nextIdx, 1);
        tabsContainer.querySelectorAll<HTMLButtonElement>('.grade-tab')[nextIdx]?.focus();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prevIdx = (idx - 1 + GRADES.length) % GRADES.length;
        store.setGradeByIndex(prevIdx, -1);
        tabsContainer.querySelectorAll<HTMLButtonElement>('.grade-tab')[prevIdx]?.focus();
      }
    });
    tabsContainer.appendChild(tab);
  });

  const renderSpecs = (gradeId: GradeId): void => {
    const grade = GRADES.find((g) => g.id === gradeId) ?? GRADES[0];

    tabsContainer.querySelectorAll<HTMLButtonElement>('.grade-tab').forEach((tab) => {
      const isSelected = tab.dataset.gradeId === grade.id;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    const rows: Array<{ label: string; value: string; id?: string; mono?: boolean }> = [
      { label: 'HS Code', value: grade.specs.hsCode, mono: true },
      { label: 'Moisture Content', value: grade.specs.moistureContent, mono: true },
      { label: 'Cut Quality', value: grade.specs.cutQuality },
      { label: 'Defect Tolerance', value: grade.specs.defectTolerance },
      { label: 'Packaging', value: grade.specs.packaging, id: 'packing-row' },
      { label: 'Loadability', value: grade.specs.loadability, mono: true },
      { label: 'Incoterms', value: grade.specs.incoterms },
      { label: 'Payment', value: grade.specs.payment },
      { label: 'Documents', value: grade.specs.documents },
    ];

    tbody.innerHTML = rows
      .map(
        (row) => `
          <tr${row.id ? ` id="${row.id}"` : ''}>
            <th scope="row">${row.label}</th>
            <td${row.mono ? ' class="mono-figure"' : ''}>${row.value}</td>
          </tr>
        `
      )
      .join('');
  };

  copyBtn.addEventListener('click', async () => {
    const grade = GRADES[store.getActiveIndex()];
    const plainText = formatSpecPlainText(grade);
    const copied = await copyTextToClipboard(plainText);

    if (copied) {
      popup.showAlert({
        kind: 'success',
        title: `${grade.title} spec sheet copied`,
        message: 'Plain-text trade specifications are ready to paste into WhatsApp or email.',
        returnFocusEl: copyBtn,
      });
    } else {
      popup.showAlert({
        kind: 'error',
        title: 'Clipboard access blocked',
        message: 'Browser prevented automatic copy. Select the table rows or request a quotation via RFQ.',
        returnFocusEl: copyBtn,
      });
    }
  });

  renderSpecs(store.getActiveGradeId());
  store.subscribe((gradeId) => renderSpecs(gradeId));

  return section;
}
