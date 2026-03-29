import JSZip from "jszip";
import initSqlJs from "sql.js";

export interface AnkiCard {
  question: string;
  answer: string;
}

function stripHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.body.textContent?.trim() ?? "";
}

export async function parseAnkiFile(file: File): Promise<AnkiCard[]> {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  // Find the SQLite database file (collection.anki2 or collection.anki21)
  let dbFile = zip.file("collection.anki2") || zip.file("collection.anki21");

  if (!dbFile) {
    // Some .apkg files have it at root level
    const files = Object.keys(zip.files);
    const dbName = files.find(f => f.endsWith(".anki2") || f.endsWith(".anki21"));
    if (dbName) dbFile = zip.file(dbName);
  }

  if (!dbFile) {
    throw new Error("No Anki database found in file. Make sure this is a valid .apkg file.");
  }

  const dbData = await dbFile.async("uint8array");
  
  const SQL = await initSqlJs({
    locateFile: (file: string) => `https://sql.js.org/dist/${file}`,
  });

  const db = new SQL.Database(dbData);

  const results: AnkiCard[] = [];

  try {
    // Query notes table - fields are separated by \x1f (unit separator)
    const stmt = db.prepare("SELECT flds FROM notes");
    while (stmt.step()) {
      const row = stmt.get();
      const fields = (row[0] as string).split("\x1f");
      if (fields.length >= 2) {
        const question = stripHtml(fields[0]);
        const answer = stripHtml(fields[1]);
        if (question || answer) {
          results.push({ question, answer });
        }
      }
    }
    stmt.free();
  } finally {
    db.close();
  }

  if (results.length === 0) {
    throw new Error("No cards found in the Anki file.");
  }

  return results;
}
