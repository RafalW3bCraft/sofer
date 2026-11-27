import { access, cp, rm } from "node:fs/promises";
// Firebase confines uploads to its configuration directory. Copy only Vite's
// public output, never the repository or environment files, into that directory.
const source = new URL("../client/dist/", import.meta.url);
const destination = new URL("../firebase/hosting/", import.meta.url);
await access(new URL("index.html", source));
await rm(destination, { recursive: true, force: true });
await cp(source, destination, { recursive: true });
console.log("Staged client/dist in firebase/hosting.");
