const ExcelJS = require("exceljs");

async function main() {
  const input = new ExcelJS.Workbook();
  await input.xlsx.readFile("Megtartott_órák_export_MINTA.xlsx");

  const sheet = input.worksheets[0];

  const output = new ExcelJS.Workbook();

  const adatok = {};

  const honapok = [
    "januar",
    "februar",
    "marcius",
    "aprilis",
    "majus",
    "junius",
    "julius",
    "augusztus",
    "szeptember",
    "oktober",
    "november",
    "december",
  ];

  for (let i = 2; i <= sheet.rowCount; i++) {
    const row = sheet.getRow(i);

    const datum = row.getCell(1).value;
    const nev = row.getCell(5).text.trim();
    const osztaly = row.getCell(8).text.trim();
    const tantargy = row.getCell(9).text.trim();
    const statusz = row.getCell(11).text.trim();

    if (!datum || !nev || !osztaly || !tantargy) {
      continue;
    }

    if (statusz && !statusz.toLowerCase().includes("megtartott")) {
      continue;
    }

    let ev;
    let honap;
    let nap;

    if (datum instanceof Date) {
      ev = datum.getFullYear();
      honap = datum.getMonth();
      nap = datum.getDate();
    } else {
      const reszek = String(datum).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);

      if (!reszek) {
        console.log("Hibás dátum:", datum);
        continue;
      }

      ev = Number(reszek[1]);
      honap = Number(reszek[2]) - 1;
      nap = Number(reszek[3]);
    }

    if (honap < 0 || honap > 11) {
      console.log("Hibás hónap:", datum);
      continue;
    }

    const kulcs = nev + "_" + ev + "_" + honap;

    if (!adatok[kulcs]) {
      adatok[kulcs] = {
        nev: nev,
        ev: ev,
        honap: honap,
        osztalyok: {},
      };
    }

    if (!adatok[kulcs].osztalyok[osztaly]) {
      adatok[kulcs].osztalyok[osztaly] = {};
    }

    if (!adatok[kulcs].osztalyok[osztaly][tantargy]) {
      adatok[kulcs].osztalyok[osztaly][tantargy] = {};
    }

    if (!adatok[kulcs].osztalyok[osztaly][tantargy][nap]) {
      adatok[kulcs].osztalyok[osztaly][tantargy][nap] = 0;
    }

    adatok[kulcs].osztalyok[osztaly][tantargy][nap]++;
  }

  for (const kulcs in adatok) {
    const adat = adatok[kulcs];

    const munkalapNev = (
      adat.nev +
      " " +
      honapok[adat.honap] +
      " " +
      adat.ev
    ).substring(0, 31);

    const munkalap = output.addWorksheet(munkalapNev);

    munkalap.mergeCells("A1:F1");
    munkalap.getCell("A1").value = adat.nev;
    munkalap.getCell("A1").font = {
      bold: true,
      size: 16,
    };

    munkalap.mergeCells("A2:F2");
    munkalap.getCell("A2").value = honapok[adat.honap] + " " + adat.ev;

    munkalap.getCell("A2").font = {
      bold: true,
      size: 14,
    };

    munkalap.addRow([]);
    munkalap.addRow([
      "Osztály",
      "Tantárgy",
      "1.",
      "2.",
      "3.",
      "4.",
      "5.",
      "6.",
      "7.",
      "8.",
      "9.",
      "10.",
      "11.",
      "12.",
      "13.",
      "14.",
      "15.",
      "16.",
      "17.",
      "18.",
      "19.",
      "20.",
      "21.",
      "22.",
      "23.",
      "24.",
      "25.",
      "26.",
      "27.",
      "28.",
      "29.",
      "30.",
      "31.",
      "Összesen",
    ]);

    const fejléc = munkalap.getRow(4);

    fejléc.font = {
      bold: true,
    };

    fejléc.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    let sor = 5;

    const osztalyLista = Object.keys(adat.osztalyok).sort();

    for (const osztaly of osztalyLista) {
      const tantargyak = adat.osztalyok[osztaly];
      const tantargyLista = Object.keys(tantargyak).sort();

      const kezdoSor = sor;

      for (const tantargy of tantargyLista) {
        const napok = tantargyak[tantargy];

        let osszesen = 0;

        const adatsor = [osztaly, tantargy];

        for (let nap = 1; nap <= 31; nap++) {
          const darab = napok[nap] || 0;

          adatsor.push(darab);
          osszesen += darab;
        }

        adatsor.push(osszesen);

        munkalap.addRow(adatsor);

        sor++;
      }

      if (sor - kezdoSor > 1) {
        munkalap.mergeCells("A" + kezdoSor + ":A" + (sor - 1));
      }
    }

    munkalap.columns.forEach((oszlop, index) => {
      if (index === 0) {
        oszlop.width = 15;
      } else if (index === 1) {
        oszlop.width = 25;
      } else {
        oszlop.width = 7;
      }
    });

    munkalap.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        cell.alignment = {
          horizontal: "center",
          vertical: "middle",
        };

        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });
    });

    munkalap.getColumn(1).alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    munkalap.getColumn(2).alignment = {
      horizontal: "left",
      vertical: "middle",
    };
  }

  await output.xlsx.writeFile("osszesitett_orak.xlsx");

  console.log("Az összesítés elkészült!");
}

main().catch((error) => {
  console.error("Hiba történt:", error);
});
