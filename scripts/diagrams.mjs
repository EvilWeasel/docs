import { mkdir, readFile, writeFile } from "node:fs/promises";

import { firewall, gitObjects } from "./lesson-diagrams.mjs";
import { rockyDiagrams, rockyScene, rockySvg } from "./rocky-diagrams.mjs";

const dest = new URL("../public/diagrams/", import.meta.url);
const diagrams = [
  firewall,
  gitObjects,
  {
    id: "image-size",
    name: "Datenmenge eines Scans",
    description: "Vom Scanformat über die Pixelzahl zur unkomprimierten Datenmenge: bei 20 mal 12 Zoll, 400 dpi und 16 Bit pro Pixel etwa 73,24 MiB.",
    nodes: [
      [28, 150, 182, 101, "Scanfläche", "20 × 12 Zoll", "blue"],
      [298, 150, 184, 101, "Pixel", "8.000 × 4.800", "violet"],
      [570, 150, 182, 101, "Speicher", "≈ 73,24 MiB", "green"],
    ],
    arrows: [[211,200,288,200],[483,200,560,200]],
    annotations: [[248, 176, "400 dpi"], [520, 176, "16 bit / px"]],
  },
];
const palette = {
  blue: ["#dbeafe", "#2563eb"],
  violet: ["#ede9fe", "#7c3aed"],
  green: ["#dcfce7", "#087347"],
  red: ["#fee2e2", "#b91c1c"],
};
const xml = (s) => s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const size = { width: 780, height: 394 };
const heading = { x: 28, y: 30 };
function scene(diagram) {
  let seq = 0;
  const shape = (type, x, y, width, height, props = {}) => ({
    id: `${diagram.id}-${++seq}`, type, x, y, width, height, angle: 0,
    strokeColor: "#25354e", backgroundColor: "transparent", fillStyle: "solid",
    strokeWidth: 2, strokeStyle: "solid", roughness: 0, opacity: 100,
    groupIds: [], frameId: null, index: null, roundness: null, seed: seq * 4093,
    version: 1, versionNonce: seq * 65537, isDeleted: false, boundElements: null,
    updated: 1700000000000, link: null, locked: false, ...props,
  });
  const label = (x,y,w,text,fontSize=20,center=false) => shape("text",x,y,w,fontSize*1.25,{
    text, originalText:text, fontSize,fontFamily:2,textAlign:center?"center":"left",
    verticalAlign:"top", containerId:null, autoResize:false, lineHeight:1.25,
  });
  return {
    type: "excalidraw", version: 2, source: "https://evilweasel.github.io/docs/",
    elements: [
      label(heading.x,heading.y,(diagram.size?.width ?? size.width)-56,diagram.name,diagram.headingSize ?? 30),
      ...diagram.nodes.flatMap(([x,y,w,h,title,sub,color]) => [
        shape("rectangle",x,y,w,h,{backgroundColor:palette[color][0],strokeColor:palette[color][1],roundness:{type:3}}),
        label(x+8,y+18,w-16,title,diagram.nodeTitleSize ?? 23,true),label(x+8,y+52,w-16,sub,diagram.nodeSubSize ?? 17,true),
      ]),
      ...diagram.arrows.map(([x,y,tx,ty]) => shape("arrow",x,y,tx-x,Math.abs(ty-y),{
        points:[[0,0],[tx-x,ty-y]], lastCommittedPoint:null, startBinding:null,
        endBinding:null, startArrowhead:null, endArrowhead:"arrow", elbowed:false,
      })),
      ...(diagram.annotations??[]).map(([x,y,value])=>label(x-42,y,84,value,13,true)),
    ],
    appState: { viewBackgroundColor: "#f8fafc", gridModeEnabled: false },
    files: {},
  };
}
function compact(d) {
  if (d.compact) return d.compact;
  const box = (index,x,y,w,h) => [x,y,w,h,...d.nodes[index].slice(4)];
  return {
    ...d, size:{width:360,height:370}, headingSize:19,
    nodes:[box(0,88,58,184,80),box(1,88,163,184,80),box(2,88,268,184,80)],
    arrows:[[180,139,180,158],[180,244,180,263]],
    annotations:[[230,154,"400 dpi"],[236,259,"16 bit / px"]],
  };
}
function svg(d) {
  const { width, height } = d.size ?? size;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img">
<title>${xml(d.name)}</title><desc>${xml(d.description)}</desc>
<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M1 1l5 3-5 3" fill="none" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1" fill="#cbd5e1"/></pattern></defs>
<path fill="#f8fafc" d="M0 0h${width}v${height}H0z"/><path fill="url(#dots)" opacity=".8" d="M0 0h${width}v${height}H0z"/>
<g font-family="system-ui, sans-serif" fill="#25354e">
<text x="${heading.x}" y="${heading.y+25}" font-size="${d.headingSize ?? 29}" font-weight="700">${xml(d.name)}</text>
${d.nodes.map(([x,y,w,h,title,sub,color]) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="${palette[color][0]}" stroke="${palette[color][1]}" stroke-width="1.5"/><text x="${x+w/2}" y="${y+38}" text-anchor="middle" font-size="${d.nodeTitleSize ?? 23}" font-weight="650">${xml(title)}</text><text x="${x+w/2}" y="${y+66}" text-anchor="middle" font-size="${d.nodeSubSize ?? 17}">${xml(sub)}</text></g>`).join("\n")}
${d.arrows.map(([x,y,tx,ty])=>`<path d="M${x} ${y}L${tx} ${ty}" fill="none" stroke="#64748b" stroke-width="2.5" marker-end="url(#arrow)"/>`).join("\n")}
${(d.annotations??[]).map(([x,y,value])=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="13">${xml(value)}</text>`).join("\n")}
</g></svg>\n`;
}

await mkdir(dest, {recursive:true});
for (const d of diagrams) {
  for (const [extension, content] of [["excalidraw", JSON.stringify(scene(d), null, 2)+"\n"], ["svg", svg(d)], ["compact.svg", svg(compact(d))], ["compact.excalidraw", JSON.stringify(scene(compact(d)), null, 2)+"\n"]]) {
    const file = new URL(`${d.id}${extension.startsWith("compact.") ? "-" : "."}${extension}`, dest);
    if (process.argv.includes("--check")) {
      if (await readFile(file, "utf8") !== content) throw new Error(`Outdated diagram: ${file.pathname}`);
    } else await writeFile(file, content);
  }
}

for (const [id, description, draw] of rockyDiagrams) {
  for (const compact of [false, true]) {
    const name = id + (compact ? "-compact" : "");
    const layout = draw(compact);
    for (const [extension, content] of [
      ["svg", rockySvg(description, layout)],
      ["excalidraw", JSON.stringify(rockyScene(name, layout)) + "\n"],
    ]) {
      const file = new URL(`${name}.${extension}`, dest);
      if (process.argv.includes("--check")) {
        if (await readFile(file, "utf8") !== content) throw new Error(`Outdated diagram: ${file.pathname}`);
      } else {
        await writeFile(file, content);
      }
    }
  }
}
