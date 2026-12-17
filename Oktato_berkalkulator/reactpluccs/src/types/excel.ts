export interface Napok {
  [nap: number]: number;
}

export interface Tantargyak {
  [tantargy: string]: Napok;
}

export interface Osztalyok {
  [osztaly: string]: Tantargyak;
}

export interface TanarAdat {
  nev: string;
  ev: number;
  honap: number;
  osztalyok: Osztalyok;
}

export interface OsszesitettAdatok {
  [kulcs: string]: TanarAdat;
}
