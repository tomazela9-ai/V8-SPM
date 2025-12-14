
export type Currency = 'BRL' | 'USD' | 'EUR' | 'MXN';

export interface MonthlyValues {
  jan: number;
  feb: number;
  mar: number;
  apr: number;
  may: number;
  jun: number;
  jul: number;
  aug: number;
  sep: number;
  oct: number;
  nov: number;
  dec: number;
}

export interface OrganizationalData {
  vp: string;
  vpUser: string;
  directorate: string; // Diretoria
  management: string; // Gerencia
  coordinator: string; // Coordenador
  product: string;
}

export interface Budget {
  id: string;
  description: string;
  comments: string;
  currency: Currency;
  year: number;
  contractReference: string;
  monthly: MonthlyValues;
  orgData: OrganizationalData;
}

// Relaxed to string to allow dynamic stages from Settings
export type PortfolioStage = string;

export type PortfolioStatus = 'On Track' | 'At Risk' | 'Off Track';

export interface PortfolioItem {
  id: string;
  stage: PortfolioStage;
  shortDescription: string;
  longDescription: string;
  currency: Currency;
  year: number;
  contractReference: string;
  monthly: MonthlyValues;
  orgData: OrganizationalData;
  status: PortfolioStatus;
}

export interface Contract {
  id: string;
  supplier: string;
  contractValue: number; // Total contract value
  readjustmentIndex: string; // IGPM, IPCA, etc.
  signatureDate: string;
  startDate: string;
  endDate: string;
  renewalType: 'Automatico' | 'Manual' | 'N/A';
  monthlyCost: MonthlyValues;
  currency: Currency;
  renewalNoticeDays: number; // Days before end to notify
}

// --- New Entities for Cadastros ---

export interface Supplier {
  id: string;
  name: string;
  responsible: string;
}

export interface Product {
  id: string;
  name: string;
  supplierId: string; // Link to Supplier
}

export interface CurrencyRate {
  id: string;
  currency: Currency; // The source currency (e.g., USD) to BRL
  year: number;
  rates: MonthlyValues;
}

export interface OrgEntity {
  id: string;
  name: string; // The name of the VP, Directorate, etc.
  responsible: string; // The person in charge
  email: string;
  type: 'VP' | 'Diretor' | 'Gerente' | 'Coordenador';
}

export interface StageDefinition {
  id: string;
  name: string;
  order: number;
  approverIds?: string[]; // IDs linking to OrgEntity
}

export const MOCK_EXCHANGE_RATES = {
  BRL: 1,
  USD: 5.15,
  EUR: 5.50,
  MXN: 0.30
};

export const INITIAL_MONTHLY: MonthlyValues = {
  jan: 0, feb: 0, mar: 0, apr: 0, may: 0, jun: 0,
  jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0
};

export const INITIAL_ORG_DATA: OrganizationalData = {
  vp: '', vpUser: '', directorate: '', management: '', coordinator: '', product: ''
};
