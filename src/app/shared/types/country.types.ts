export interface CountryListItem {
  name: {
    common: string;
    official: string;
  };
  flags: {
    svg: string;
  };
  region: string;
  cca3: string;
  population: number;
  area: number;
}

export interface CountryDetail extends CountryListItem {
  subregion?: string;
  capital?: string[];
  population: number;
  area: number;
  latlng?: [number, number];
  currencies?: any[];
  languages?: Record<string, string>;
  idd?: {
    root: string;
  };
  tld?: string[];
}
