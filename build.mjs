import { build } from "esbuild";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
fs.cpSync("public", "dist", { recursive: true });
execFileSync("node_modules/.bin/tailwindcss", [
  "--content",
  "./Niel.jsx",
  "--minify",
  "-o",
  "dist/tw.css",
]);
await build({
  stdin: {
    contents:
      "import React from 'react'; import {createRoot} from 'react-dom/client';import App from './Niel.jsx';createRoot(document.getElementById('app')).render(<App/>);",
    loader: "jsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  outfile: "dist/app.js",
});
fs.writeFileSync(
  "dist/index.html",
  '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#11100e"><meta name="description" content="Conheça os cortes e os serviços do Niel em Fortaleza, compare os resultados e escolha seu horário."><link rel="icon" href="seal.webp"><title>Niel Barbershop • Fortaleza</title><link rel="stylesheet" href="tw.css"><link rel="preload" href="cover.webp" as="image"></head><body><div id="app"></div><script src="app.js"></script></body></html>',
);
