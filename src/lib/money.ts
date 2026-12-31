export type Currency = 'XOF' | 'EUR';

// Parité fixe entre l'euro et le franc CFA
const FCFA_PAR_EURO = 655.957;

// Un voyage sans devise a été saisi en euros
export const toFcfa = (amount: number, currency?: Currency) =>
  currency === 'XOF' ? amount : Math.round(amount * FCFA_PAR_EURO);

const nombre = (n: number, decimals: number) =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: decimals }).format(n);

export const formatFcfa = (amount: number) => `${nombre(amount, 0)} FCFA`;

export const formatPrice = (amount: number, currency?: Currency) =>
  currency === 'XOF' ? formatFcfa(amount) : `${nombre(amount, 2)} €`;

// Équivalent dans l'autre monnaie, à titre indicatif
export const formatEquivalent = (amount: number, currency?: Currency) =>
  currency === 'XOF'
    ? `≈ ${nombre(amount / FCFA_PAR_EURO, 2)} €`
    : `≈ ${formatFcfa(toFcfa(amount, currency))}`;
