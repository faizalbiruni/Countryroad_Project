import fs from "node:fs";
import path from "node:path";
import process from "node:process";

/**
 * Menghapus database lokal beserta file WAL/SHM.
 * Saat aplikasi dijalankan kembali, skema dan data demo akan dibuat otomatis
 * oleh getDb() -> seedDatabase().
 */
const dataDir = path.join(process.cwd(), "data");
const databasePath = process.env.DATABASE_PATH
  ? path.isAbsolute(process.env.DATABASE_PATH)
    ? process.env.DATABASE_PATH
    : path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.join(dataDir, "countryroad.db");

const targets = [databasePath, `${databasePath}-wal`, `${databasePath}-shm`];
let removed = 0;

for (const target of targets) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { force: true });
    console.log(`Dihapus: ${path.relative(process.cwd(), target)}`);
    removed += 1;
  }
}

if (removed === 0) {
  console.log("Tidak ada file database yang perlu dihapus.");
}

console.log("");
console.log("Database lokal sudah direset.");
console.log("Jalankan `npm run dev` (atau `npm run build && npm start`) untuk membuat");
console.log("ulang skema dan mengisi data demo secara otomatis.");
