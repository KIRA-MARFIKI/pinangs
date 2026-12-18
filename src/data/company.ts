export interface CompanyProfile {
  brandName: string;
  logoSrc: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
  whatsappDisplay: string;
  whatsappDigits: string;
  email: string;
  linkedinUrl: string;
  warehouseAddress: string;
  portOfLoading: string;
  originSummary: string;
}

export const COMPANY: CompanyProfile = {
  brandName: "Pinang's",
  logoSrc: './images/pinangs_logo.webp',
  logoAlt: "Pinang's Export Logo",
  logoWidth: 67,
  logoHeight: 36,
  whatsappDisplay: '[WHATSAPP PLACEHOLDER]',
  whatsappDigits: '6200000000000',
  email: 'export@placeholder-domain.com',
  linkedinUrl: 'https://www.linkedin.com',
  warehouseAddress: '[ADDRESS PLACEHOLDER]',
  portOfLoading: '[PORT PLACEHOLDER]',
  originSummary:
    'We source mature Indonesian areca nuts directly from smallholder farming collectives across Sumatra. Every incoming harvest undergoes controlled sun and mechanical re-drying to reach 5% maximum moisture before manual splitting, optical defect sorting, and 100-seed batch cut testing. Export lots are packed in moisture-protected 50 kg or 60 kg jute or polypropylene bags with complete Phytosanitary Certificate, Certificate of Origin (Form AI or IP), and Fumigation compliance prior to container loading.',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${COMPANY.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(subject: string, body: string): string {
  return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
