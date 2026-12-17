import ExcelJS from "exceljs";
import { datumFeldolgozas, egyediMunkalapNev } from "./excelHelpers";
import { logoBetoltes } from "./logo";
import type { OsszesitettAdatok } from "../types/excel";
import { honapok } from "../constants";

export async function excelFeldolgozas(file: File) {
  const input = new ExcelJS.Workbook();
  await input.xlsx.load(await file.arrayBuffer());

  const sheet = input.worksheets[0];
  if (!sheet) throw new Error("A fájl nem tartalmaz munkalapot!");

  const output = new ExcelJS.Workbook();
  const adatok: OsszesitettAdatok = {};

  const logo = await logoBetoltes();
  const logoId = logo
    ? output.addImage({ base64: logo.base64, extension: "png" })
    : undefined;

  for (let i = 2; i <= sheet.rowCount; i++) {
    const row = sheet.getRow(i);

    const datum = datumFeldolgozas(row.getCell(1).value);
    const nev = row.getCell(5).text.trim();
    const osztaly = row.getCell(8).text.trim();
    const tantargy = row.getCell(9).text.trim();
    const statusz = row.getCell(11).text.trim();

    if (!datum || !nev || !osztaly || !tantargy) continue;

    if (statusz && !statusz.toLowerCase().includes("megtartott")) continue;

    const { ev, honap, nap } = datum;
    const kulcs = `${nev}_${ev}_${honap}`;

    adatok[kulcs] ??= { nev, ev, honap, osztalyok: {} };
    adatok[kulcs].osztalyok[osztaly] ??= {};
    adatok[kulcs].osztalyok[osztaly][tantargy] ??= {};

    const napok = adatok[kulcs].osztalyok[osztaly][tantargy];
    napok[nap] = (napok[nap] || 0) + 1;
  }

  const hasznaltNevek = new Set<string>();

  for (const adat of Object.values(adatok)) {
    const nev = `${adat.nev} ${honapok[adat.honap]} ${adat.ev}`;
    const munkalap = output.addWorksheet(egyediMunkalapNev(nev, hasznaltNevek));

    munkalap.columns = [
      { width: 19 },
      { width: 32 },
      { width: 56 },
      { width: 16 },
      { width: 28 },
    ];

    const vekonySzegely = {
      top: { style: "thin" as const, color: { argb: "FF000000" } },
      left: { style: "thin" as const, color: { argb: "FF000000" } },
      bottom: { style: "thin" as const, color: { argb: "FF000000" } },
      right: { style: "thin" as const, color: { argb: "FF000000" } },
    };

    munkalap.mergeCells("B1:E1");

    const fejléc = munkalap.getCell("B1");

    fejléc.value =
      "Szegedi SZC Vasvári Pál Gazdasági és Informatikai Technikum\n" +
      "* 6722 Szeged, Gutenberg u. 11.       e-mail: info@vasvari.org\n" +
      "( 62/ 425-322; 426-202; 420-181       OM azonosító: 203052/010";

    fejléc.font = {
      name: "Arial",
      bold: false,
      size: 11,
    };

    fejléc.alignment = {
      horizontal: "left",
      vertical: "middle",
      wrapText: true,
    };

    if (logoId !== undefined && logo) {
      const maxSzelesseg = 105;
      const maxMagassag = 85;
      const arany = Math.min(
        maxSzelesseg / logo.width,
        maxMagassag / logo.height,
      );

      const szelesseg = logo.width * arany;
      const magassag = logo.height * arany;

      munkalap.addImage(logoId, {
        tl: {
          col: 0.5,
          row: 0.5,
        },
        ext: {
          width: szelesseg,
          height: magassag,
        },
      });
    }

    munkalap.getRow(1).height = 95;

    munkalap.mergeCells("A2:E2");

    munkalap.getCell("A2").value =
      `A ${adat.ev}. ${honapok[adat.honap]} hónap során\n` +
      "a felnőttek oktatásában\n" +
      "megtartott tanítási órák kimutatása";

    munkalap.getCell("A2").font = {
      name: "Arial",
      bold: true,
      size: 14,
    };

    munkalap.getCell("A2").alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };

    munkalap.getCell("A2").fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFD5E5FA" },
    };

    munkalap.getRow(2).height = 105;
    munkalap.getRow(3).height = 12;

    munkalap.getCell("A4").value = "Név:";
    munkalap.getCell("B4").value = adat.nev;
    munkalap.mergeCells("B4:E4");

    munkalap.getCell("A4").font = {
      name: "Arial",
      size: 11,
    };

    munkalap.getCell("B4").font = {
      name: "Arial",
      bold: true,
      size: 11,
    };

    munkalap.getRow(4).height = 25;
    munkalap.getRow(5).height = 12;

    munkalap.mergeCells("A6:A7");
    munkalap.mergeCells("B6:B7");
    munkalap.mergeCells("C6:C7");
    munkalap.mergeCells("D6:D7");
    munkalap.mergeCells("E6:E7");

    munkalap.getCell("A6").value = "Oktató neve";
    munkalap.getCell("B6").value = "Osztály\nés csoport";
    munkalap.getCell("C6").value = "Tantárgy (téma)";

    munkalap.getCell("D6").value =
      honapok[adat.honap].substring(0, 3).toUpperCase() +
      ".\nEllátott órák száma";

    munkalap.getCell("E6").value = "Időpontja";

    for (let oszlop = 1; oszlop <= 5; oszlop++) {
      for (let sor = 6; sor <= 7; sor++) {
        const cella = munkalap.getCell(sor, oszlop);

        cella.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFF09978" },
        };

        cella.font = {
          name: "Arial",
          bold: true,
          size: 10,
        };

        cella.alignment = {
          horizontal: "center",
          vertical: "middle",
          wrapText: true,
        };

        cella.border = vekonySzegely;
      }
    }

    munkalap.getRow(6).height = 35;
    munkalap.getRow(7).height = 65;

    for (const osztaly of Object.keys(adat.osztalyok).sort()) {
      const tantargyak = adat.osztalyok[osztaly];

      for (const tantargy of Object.keys(tantargyak).sort()) {
        const napok = tantargyak[tantargy];

        let osszesen = 0;
        const idopontok: string[] = [];

        for (let nap = 1; nap <= 31; nap++) {
          const darab = napok[nap] || 0;
          if (!darab) continue;

          osszesen += darab;

          const datum =
            `${adat.ev}.` +
            `${String(adat.honap + 1).padStart(2, "0")}.` +
            `${String(nap).padStart(2, "0")}`;

          idopontok.push(`${datum} ${darab} óra`);
        }

        const sor = munkalap.addRow([
          adat.nev,
          osztaly,
          tantargy,
          osszesen,
          idopontok.join("\n"),
        ]);

        sor.height = Math.max(45, idopontok.length * 18);

        sor.eachCell((cella, oszlop) => {
          cella.border = vekonySzegely;

          cella.font = {
            name: "Arial",
            size: 10,
          };

          cella.alignment = {
            horizontal: oszlop === 3 || oszlop === 5 ? "center" : "left",
            vertical: "middle",
            wrapText: true,
          };

          if (oszlop >= 2 && oszlop <= 5) {
            cella.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "FFFFFF00" },
            };
          }
        });
      }
    }

    const utolsoSor = munkalap.rowCount;

    if (utolsoSor > 8) {
      munkalap.mergeCells(`A8:A${utolsoSor}`);
    }

    let kezdoSor = 8;

    while (kezdoSor <= utolsoSor) {
      const osztaly = munkalap.getCell(kezdoSor, 2).value;
      let vegSor = kezdoSor;

      while (
        vegSor < utolsoSor &&
        munkalap.getCell(vegSor + 1, 2).value === osztaly
      ) {
        vegSor++;
      }

      if (vegSor > kezdoSor) {
        munkalap.mergeCells(`B${kezdoSor}:B${vegSor}`);
      }

      kezdoSor = vegSor + 1;
    }

    munkalap.pageSetup = {
      paperSize: 9,
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    };

    munkalap.pageSetup.margins = {
      left: 0.25,
      right: 0.25,
      top: 0.5,
      bottom: 0.5,
      header: 0.2,
      footer: 0.2,
    };
  }

  const buffer = await output.xlsx.writeBuffer();

  const blob = new Blob([buffer as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "osszesitett_orak.xlsx";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return Object.keys(adatok).length;
}
