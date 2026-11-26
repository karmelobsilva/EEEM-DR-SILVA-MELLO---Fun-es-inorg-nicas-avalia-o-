export interface AnionEntry {
  formula: string;
  name: string;
}

export const ANION_TABLE: AnionEntry[] = [
  { formula: 'Cl^-', name: 'Cloreto' },
  { formula: 'Br^-', name: 'Brometo' },
  { formula: 'I^-', name: 'Iodeto' },
  { formula: 'F^-', name: 'Fluoreto' },
  { formula: 'S^2-', name: 'Sulfeto' },
  { formula: 'SO4^2-', name: 'Sulfato' },
  { formula: 'SO3^2-', name: 'Sulfito' },
  { formula: 'NO3^-', name: 'Nitrato' },
  { formula: 'NO2^-', name: 'Nitrito' },
  { formula: 'CO3^2-', name: 'Carbonato' },
  { formula: 'PO4^3-', name: 'Fosfato' },
  { formula: 'ClO^-', name: 'Hipoclorito' },
  { formula: 'ClO3^-', name: 'Clorato' },
];
