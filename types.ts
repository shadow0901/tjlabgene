export interface Dataset {
  id: string;
  title: string;
  collectionName: string;
  organism: string;
  tissue: string;
  disease: string;
  assay: string;
  cellCount: number;
  sex: string;
  ethnicity: string;
  developmentStage: string;
  publicationDate: string;
  downloadSize: string; // e.g., "1.2 GB"
}

export enum FilterCategory {
  ORGANISM = 'organism',
  TISSUE = 'tissue',
  DISEASE = 'disease',
  ASSAY = 'assay',
  SEX = 'sex',
  ETHNICITY = 'ethnicity',
}

export interface FilterState {
  [FilterCategory.ORGANISM]: string[];
  [FilterCategory.TISSUE]: string[];
  [FilterCategory.DISEASE]: string[];
  [FilterCategory.ASSAY]: string[];
  [FilterCategory.SEX]: string[];
  [FilterCategory.ETHNICITY]: string[];
}

export interface FacetOption {
  label: string;
  count: number;
  value: string;
}

export interface SearchResponse {
  filters: Partial<FilterState>;
  explanation: string;
}
