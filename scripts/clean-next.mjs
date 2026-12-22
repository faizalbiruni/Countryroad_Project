import fs from "node:fs";

/**
 * Menghapus folder .next secara menyeluruh.
 *
 * Berguna saat berpindah bundler (webpack <-> Turbopack) atau ketika
 * muncul error "Cannot find module" akibat artefak build yang tercampur.
 */
fs.rmSync(".next", { recursive: true, force: true });
console.log("Folder .next dihapus.");
