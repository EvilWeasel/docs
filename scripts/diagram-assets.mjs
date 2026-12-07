import { cp, mkdir } from "node:fs/promises";

const packageEntry = new URL(import.meta.resolve("@excalidraw/excalidraw"));
const destination = new URL("../public/diagram-assets/", import.meta.url);

await mkdir(destination, { recursive: true });
await cp(new URL("fonts/", packageEntry), new URL("fonts/", destination), { recursive: true });
