export async function logoBetoltes(): Promise<{
  base64: string;
  width: number;
  height: number;
} | null> {
  try {
    const response = await fetch("/vasvari_logo.png");

    if (!response.ok) {
      throw new Error("A logó nem található!");
    }

    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const kep = new DataView(buffer);

    const width = kep.getUint32(16);
    const height = kep.getUint32(20);

    let binary = "";

    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }

    return {
      base64: `data:image/png;base64,${btoa(binary)}`,
      width,
      height,
    };
  } catch (error) {
    console.error("Logó betöltési hiba:", error);
    return null;
  }
}
