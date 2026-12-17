import { useState } from "react";
import "./App.css";
import { excelFeldolgozas } from "./helpers/excelGenerator";

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uzenet, setUzenet] = useState("");

  const feldolgozas = async () => {
    if (!file) {
      setUzenet("Először válassz ki egy Excel fájlt!");
      return;
    }

    setLoading(true);
    setUzenet("");

    try {
      const darab = await excelFeldolgozas(file);

      setUzenet(
        darab === 0
          ? "Nem található feldolgozható adat az Excel fájlban."
          : `Sikeres feldolgozás! ${darab} munkalap készült.`,
      );
    } catch (error) {
      console.error("Hiba történt:", error);
      setUzenet("Hiba történt az Excel fájl feldolgozása során!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Óraösszesítő</h1>

      <p>
        Töltsd fel a megtartott órák exportált Excel fájlját az összesítés
        elkészítéséhez.
      </p>

      <div className="upload-box">
        <input
          type="file"
          accept=".xlsx"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setUzenet("");
          }}
        />

        {file && <p className="file-name">Kiválasztott fájl: {file.name}</p>}

        <button onClick={feldolgozas} disabled={!file || loading}>
          {loading ? "Feldolgozás..." : "Excel feldolgozása"}
        </button>
      </div>

      {uzenet && <p className="message">{uzenet}</p>}
    </div>
  );
}

export default App;
