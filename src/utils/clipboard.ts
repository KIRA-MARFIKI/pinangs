import { COMPANY } from '../data/company';
import type { ArecaGrade } from '../data/grades';

export function formatSpecPlainText(grade: ArecaGrade): string {
  const { specs } = grade;
  return [
    `${COMPANY.brandName} | ARECA NUT EXPORT SPECIFICATION`,
    `Grade: ${grade.title}`,
    `HS Code: ${specs.hsCode}`,
    `Moisture Content: ${specs.moistureContent}`,
    `Cut Quality: ${specs.cutQuality}`,
    `Defect Tolerance: ${specs.defectTolerance}`,
    `Packaging: ${specs.packaging}`,
    `Loadability: ${specs.loadability}`,
    `Incoterms: ${specs.incoterms}`,
    `Payment: ${specs.payment}`,
    `Documents: ${specs.documents}`,
    `Port of Loading: ${COMPANY.portOfLoading}`,
  ].join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
