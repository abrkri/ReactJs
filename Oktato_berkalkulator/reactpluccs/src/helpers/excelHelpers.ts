import ExcelJS from "exceljs";

export function datumFeldolgozas(datum: ExcelJS.CellValue) {
  let ev: number;
  let honap: number;
  let nap: number;

  if (datum instanceof Date) {
    ev = datum.getFullYear();
    honap = datum.getMonth();
    nap = datum.getDate();
  } else if (typeof datum === "number") {
    const excelDatum = new Date(Date.UTC(1899, 11, 30) + datum * 86400000);

    ev = excelDatum.getUTCFullYear();
    honap = excelDatum.getUTCMonth();
    nap = excelDatum.getUTCDate();
  } else {
    const reszek = String(datum).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);

    if (!reszek) return null;

    ev = Number(reszek[1]);
    honap = Number(reszek[2]) - 1;
    nap = Number(reszek[3]);
  }

  if (honap < 0 || honap > 11 || nap < 1 || nap > 31) {
    return null;
  }

  return { ev, honap, nap };
}

export function egyediMunkalapNev(nev: string, hasznaltNevek: Set<string>) {
  const alapNev = nev.replace(/[\\/*?:[\]]/g, "").substring(0, 31);

  let munkalapNev = alapNev;
  let sorszam = 1;

  while (hasznaltNevek.has(munkalapNev.toLowerCase())) {
    const veg = ` (${sorszam++})`;
    munkalapNev = alapNev.substring(0, 31 - veg.length) + veg;
  }

  hasznaltNevek.add(munkalapNev.toLowerCase());

  return munkalapNev;
}
