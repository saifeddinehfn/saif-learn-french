const fs = require("node:fs");
const source = "node_modules/pdfjs-dist";
const dest = process.argv[2] + "/reader-5.4.624";
fs.mkdirSync(dest, { recursive:true });
for (const name of ["pdf.min.mjs","pdf.worker.min.mjs"])
  fs.copyFileSync(source + "/legacy/build/" + name, dest + "/" + name);
for (const name of ["LICENSE","standard_fonts","cmaps","wasm","iccs"])
  fs.cpSync(source + "/" + name, dest + "/" + name, { recursive:true });
