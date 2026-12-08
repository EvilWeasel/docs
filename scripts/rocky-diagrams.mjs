// One set of drawing primitives drives both the SVG and editable scene.
// Layouts are composed independently at 780 and 360 px: mobile is not a reduction.
const colors = {
  ink: "#132e32", muted: "#3f5b62", paper: "#f5faf9",
  teal: ["#deefe9", "#176856"], blue: ["#e5eff9", "#2d5a89"],
  sand: ["#fff1d9", "#875319"], rose: ["#fbe7e5", "#9d3e38"],
  white: ["#ffffff", "#466367"],
};
const rect = (x,y,w,h,fill,stroke="transparent",radius=10,dashed=false) => ({t:"rect",x,y,w,h,fill,stroke,radius,dashed});
const txt = (x,y,w,text,fs=16,ink=colors.ink,weight=500,mono=false) => ({t:"text",x,y,w,text,fs,ink,weight,mono});
const line = (points,ink=colors.muted,dashed=false,arrow=true) => ({t:"line",points,ink,dashed,arrow});
const rule = (x,y,w) => line([[x,y],[x+w,y]],"#bfd1cd",false,false);
const card = (x,y,w,h,tone,id,title,detail,extra="") => {
  const [fill,stroke] = colors[tone];
  return [
    rect(x,y,w,h,fill,stroke),
    txt(x+13,y+10,w-26,id,12,stroke,760,true),
    txt(x+13,y+29,w-26,title,20,colors.ink,750),
    txt(x+13,y+55,w-26,detail,15,colors.muted),
    ...(extra ? [txt(x+13,y+76,w-26,extra,14,stroke,600,true)] : []),
  ];
};
const bar = (x,y,w,title,body,tone="teal") => [
  rect(x,y,w,56,colors[tone][0]),
  txt(x+12,y+7,w-24,title,13,colors[tone][1],780,true),
  txt(x+12,y+28,w-24,body,15,colors.ink,580),
];
const frame = (mobile,title,kicker,story) => {
  const w = mobile ? 360 : 780;
  return [
    rect(0,0,w,5,"#176856","transparent",0),
    txt(18,16,w-36,kicker,12,"#176856",780,true),
    txt(18,35,w-36,title,mobile?24:29,colors.ink,800),
    txt(18,mobile?67:74,w-36,story,mobile?14:16,colors.muted),
  ];
};
const layout = (mobile,height,title,kicker,story,body) => ({
  width: mobile ? 360 : 780, height, elements: [...frame(mobile,title,kicker,story),...body],
});

const network = (m) => {
  const title = "Vom Namen zur Webseite";
  const kicker = "NORDSTERN / NETZWERK / 01";
  return m ? layout(m, 673, title, kicker, "Zwei Gespräche, ein Ziel: srv1", [
    ...card(18,96,324,84,"blue","01 · CLIENT","Browser auf dem Host","Öffnet z. B. http://srv1/"),
    line([[148,182],[148,195]],colors.blue[1],true),
    ...card(18,199,324,84,"white","A · NAMENSAUFLÖSUNG","DNS oder hosts-Datei","Liefert eine Adresse, keine Webseite."),
    line([[148,286],[148,301]],colors.blue[1],true),
    ...card(18,305,324,84,"sand","B · TRANSPORT","Privater Pfad zur VM","Host-only oder NAT-Portweiterleitung"),
    line([[148,392],[148,406]],colors.muted),
    rect(12,412,336,185,"transparent",colors.teal[1],12,true),
    txt(24,417,312,"SRV1 / ROCKY LINUX",12,colors.teal[1],780,true),
    ...card(23,437,314,63,"teal","02 · EINGANG","firewalld prüft den Port",""),
    line([[148,502],[148,513]]),
    ...card(23,517,314,70,"teal","03 · LISTENER","nginx liefert die Seite","HTTP-Antwort mit Statuscode."),
    ...bar(18,605,324,"DIAGNOSE","Name, Route, Regel, Dienst: einzeln.")
  ]) : layout(m, 446, title, kicker, "Der Name wird aufgelöst. Die HTTP-Anfrage läuft danach über einen erreichbaren Pfad.", [
    ...card(19,123,193,93,"blue","01 · CLIENT","Browser / curl","Öffnet http://srv1/"),
    ...card(19,255,193,93,"white","A · AUFLÖSUNG","DNS oder hosts","Liefert eine Adresse."),
    line([[78,219],[78,249]],colors.blue[1],true),
    line([[152,251],[152,223]],colors.blue[1],true),
    ...card(260,123,207,93,"sand","B · TRANSPORT","Pfad zur VM","Host-only / NAT-Forward"),
    line([[215,169],[252,169]]),
    rect(505,104,256,254,"transparent",colors.teal[1],12,true),
    txt(519,111,225,"SRV1 / ROCKY LINUX",12,colors.teal[1],780,true),
    ...card(522,139,220,82,"teal","02 · EINGANG","firewalld","Zone erlaubt HTTP?"),
    line([[470,169],[515,169]]),
    line([[630,224],[630,250]]),
    ...card(522,256,220,83,"teal","03 · LISTENER","nginx","Liefert eine HTTP-Antwort."),
    txt(260,267,225,"Keine Magie durch NAT:",16,colors.sand[1],750),
    txt(260,296,225,"NAT allein erlaubt nicht\nvon außen den VM-Zugriff.",15,colors.muted),
    rule(19,370,742),
    ...bar(19,378,742,"DIAGNOSE","Name, Erreichbarkeit, Firewall-Regel und Listener getrennt prüfen.")
  ]);
};

const permissionRows = [
  ["teal","01 · OWNER","alice","rw-  →  lesen + schreiben"],
  ["blue","02 · GROUP","webteam","r--  →  nur lesen"],
  ["sand","03 · OTHER","übrige Nutzer","---  →  kein Zugriff"],
];
const permissions = (m) => {
  const title = m ? "Rechte: Welche Klasse?" : "Rechte: zuerst die Schublade";
  const kicker = "NORDSTERN / ZUGRIFF / 02";
  const file = (x,y,w) => [
    rect(x,y,w,51,"#163338"),
    txt(x+13,y+7,w-26,"DATEI: notizen.txt",12,"#aae0d0",760,true),
    txt(x+13,y+26,w-26,"-rw-r-----   alice  webteam",16,"#ffffff",700,true),
  ];
  return m ? layout(m, 634, title, kicker, "Genau ein Block zählt: Owner, Group, Other.", [
    ...file(18,96,324),
    ...permissionRows.flatMap((r,i) => card(18,162+i*91,324,80,...r)),
    ...card(18,442,324,85,"white","VERZEICHNISRECHTE","x: den Pfad durchqueren","r: Namen im Ordner auflisten"),
    rect(18,541,324,79,colors.teal[0]),
    txt(30,550,300,"LEAST PRIVILEGE",13,colors.teal[1],780,true),
    txt(30,575,300,"Die Gruppe liest nur. Schreibrecht gibt’s\ngezielt für die Aufgabe, nicht für alle.",15,colors.ink,570),
  ]) : layout(m, 416, title, kicker, "Für normale Modusbits zählt genau eine Klasse. Die Rechte der Klassen werden nicht addiert.", [
    ...file(19,109,742),
    ...permissionRows.flatMap((r,i) => card(19+i*251,180,240,83,...r)),
    ...card(19,282,353,83,"white","VERZEICHNISRECHTE","x: den Pfad durchqueren","r: Namen im Ordner auflisten"),
    ...card(387,282,374,83,"teal","LEAST PRIVILEGE","Nur so viel wie nötig","webteam darf lesen, aber nicht schreiben."),
    txt(19,378,742,"Wichtig: Ein „x“ auf dem Ordner macht die Datei darin nicht ausführbar.",15,colors.muted,550),
  ]);
};

const defense = (m) => {
  const title = "Drei getrennte Entscheidungen";
  const kicker = "NORDSTERN / HARDENING / 03";
  const pieces = [
    ["blue","01 · PAKET","firewalld","Darf TCP/80 aus der aktiven Zone rein?","firewall-cmd --get-active-zones"],
    ["sand","02 · DATEI","Klassische Rechte","Darf der nginx-Worker den Pfad lesen?","ls -ld /var/www/nordstern"],
    ["teal","03 · POLICY","SELinux","Darf dieser Prozess diesen Dateityp lesen?","ls -Zd /var/www/nordstern"],
  ];
  return m ? layout(m, 622, "Drei Ebenen, drei Fragen", kicker, "Ein grüner Check ersetzt die anderen nicht.", [
    ...pieces.flatMap((r,i)=>card(18,96+i*112,324,101,...r)),
    rect(18,439,324,168,colors.rose[0],colors.rose[1]),
    txt(30,451,300,"BEISPIEL / HTTP 403",12,colors.rose[1],780,true),
    txt(30,473,300,"Netz offen, Inhalt gesperrt",19,colors.ink,750),
    txt(30,505,300,"Die Verbindung klappt. Prüfe nun die\nDateirechte und den SELinux-Kontext.",15,colors.muted),
    rule(31,556,298),
    txt(30,570,300,"Beleg suchen. Regel gezielt korrigieren.",14,colors.ink,620),
  ]) : layout(m, 387, title, kicker, "Wenn die Seite nicht lädt: Prüfe die passende Ebene, statt alle Schutzschichten zu lockern.", [
    ...card(19,116,242,101,"blue","01 · PAKET","firewalld","Erlaubt die Zone TCP/80?","firewall-cmd"),
    ...card(269,116,242,101,"sand","02 · DATEI","Klassische Rechte","Kommt nginx an die Datei?","ls -ld"),
    ...card(519,116,242,101,"teal","03 · POLICY","SELinux","Passt das Label zur Policy?","ls -Zd"),
    rect(19,236,742,105,colors.rose[0],colors.rose[1]),
    txt(32,247,717,"BEISPIEL / HTTP 403",12,colors.rose[1],780,true),
    txt(32,269,717,"Netz offen, Inhalt gesperrt",20,colors.ink,750),
    txt(32,299,717,"Die Verbindung klappt. Jetzt Dateirechte und SELinux-Kontext prüfen, statt die Firewall umzubauen.",15,colors.muted),
    txt(19,351,742,"Eine Konfigurationsänderung braucht einen passenden Beleg und einen erneuten Test.",15,colors.muted,550),
  ]);
};

const recovery = (m) => {
  const title = "Restore ist erst der Anfang";
  const kicker = "NORDSTERN / BETRIEB / 04";
  const steps = [
    ["blue","01 · RESTORE","Separat wiederherstellen","Archiv in Testziel auspacken."],
    ["sand","02 · PRÜFEN","Funktion beweisen","Inhalt, Rechte, Kontext, HTTP."],
    ["teal","03 · FREIGEBEN","Kontrolliert umschalten","Erst danach Traffic erlauben."],
    ["white","04 · ÜBERGEBEN","Notizen hinterlassen","Stand, RPO/RTO, nächste Schritte."],
  ];
  return m ? layout(m, 642, title, kicker, "Erst prüfen, dann Kunden wieder öffnen.", [
    ...card(18,97,324,82,...steps[0]),
    line([[242,181],[242,193]]),
    ...card(18,198,324,82,...steps[1]),
    line([[242,282],[242,296]]),
    ...card(18,300,324,82,...steps[2]),
    line([[242,384],[242,398]]),
    ...card(18,402,324,82,...steps[3]),
    rect(18,502,324,72,colors.rose[0],colors.rose[1]),
    txt(30,512,300,"STOPP / WENN EIN CHECK SCHEITERT",12,colors.rose[1],780,true),
    txt(30,537,300,"Abweichung sichern und bei 02 bleiben.",15,colors.ink,550),
    ...bar(18,581,324,"ABNAHME","Protokoll statt Bauchgefühl.")
  ]) : layout(m, 387, title, kicker, "Erst separat wiederherstellen, dann prüfen und kontrolliert wieder öffnen.", [
    ...card(18,126,167,97,"blue","01 · RESTORE","Restore","Archiv in Testziel\nauspacken."),
    ...card(212,126,167,97,"sand","02 · PRÜFEN","Funktionstest","Inhalt, Rechte,\nKontext und HTTP."),
    ...card(406,126,167,97,"teal","03 · FREIGEBEN","Umschalten","Erst danach den\nTraffic erlauben."),
    ...card(600,126,167,97,"white","04 · ÜBERGEBEN","Übergabe","Stand, RPO/RTO,\nnächste Schritte."),
    ...[185,379,573].map(x=>line([[x+2,170],[x+24,170]])),
    line([[292,225],[292,261]],colors.rose[1],true),
    rect(211,267,547,64,colors.rose[0],colors.rose[1]),
    txt(225,277,521,"STOPP / WENN EIN CHECK SCHEITERT",12,colors.rose[1],780,true),
    txt(225,301,521,"Abweichung protokollieren. Bei 02 bleiben; Traffic unverändert.",15,colors.ink,550),
    txt(18,349,740,"Abnahme: Zeitpunkt, Prüfergebnis und verbleibende Risiken im Übergabe-Ticket festhalten.",15,colors.muted,550),
  ]);
};

export const rockyDiagrams = [
  ["rocky-network","Namensauflösung, privater Netzwerkpfad, Firewalld und nginx auf der Rocky-VM.",network],
  ["rocky-permissions","Linux-Dateirechte für Eigentümer, Gruppe und andere Nutzer sowie Verzeichnis-Rechte.",permissions],
  ["rocky-defense","Paketfilter, klassische Unix-Dateirechte und SELinux prüfen unterschiedliche Zugriffe.",defense],
  ["rocky-recovery","Separates Restore, fachliche und technische Abnahme, Freigabe und Kundenübergabe.",recovery],
];

const xml = (s) => String(s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[ch]));

export function rockySvg(description, {width, height, elements}) {
  const element = (e) => {
    if (e.t === "rect") return `<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="${e.radius}" fill="${e.fill}" stroke="${e.stroke}"${e.dashed?' stroke-dasharray="5 5"':""}/>`;
    if (e.t === "line") return `<polyline points="${e.points.map(p=>p.join(",")).join(" ")}" fill="none" stroke="${e.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${e.dashed?' stroke-dasharray="4 4"':""}${e.arrow?' marker-end="url(#arrow)"':""}/>`;
    return `<text x="${e.x}" y="${e.y+e.fs*.86}" fill="${e.ink}" font-family="${e.mono?"ui-monospace, SFMono-Regular, Consolas, monospace":"system-ui, sans-serif"}" font-size="${e.fs}" font-weight="${e.weight}">${e.text.split("\n").map((s,i)=>`<tspan x="${e.x}" dy="${i===0?0:e.fs*1.25}">${xml(s)}</tspan>`).join("")}</text>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img">
<title>${xml(elements[2].text)}</title><desc>${xml(description)}</desc>
<defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M1 1L5 3.5 1 6" fill="none" stroke="#3f5b62" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></marker>
<pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="0.85" fill="#ccdcda"/></pattern></defs>
<rect width="${width}" height="${height}" fill="${colors.paper}"/><rect width="${width}" height="${height}" fill="url(#grid)" opacity=".73"/>
${elements.map(element).join("\n")}
</svg>\n`;
}

export function rockyScene(id, { elements }) {
  const shape = (type,i,x,y,width,height,props = {}) => ({
    id: `${id}-${i}`,type,x,y,width,height,angle:0,strokeColor:colors.ink,backgroundColor:"transparent",
    fillStyle:"solid",strokeWidth:1,strokeStyle:"solid",roughness:0,opacity:100,
    groupIds:[],frameId:null,index:null,roundness:null,seed:(i+1)*4093,version:1,
    versionNonce:(i+1)*65537,isDeleted:false,boundElements:null,updated:1700000000000,link:null,locked:false,...props,
  });
  return {
    type:"excalidraw",version:2,source:"https://evilweasel.github.io/docs/",
    elements:elements.flatMap((e,i) => {
      if(e.t==="rect") return shape("rectangle",i,e.x,e.y,e.w,e.h,{ strokeColor:e.stroke, backgroundColor:e.fill, strokeStyle:e.dashed?"dashed":"solid", roundness:e.radius ? {type:3,value:e.radius} : null });
      if(e.t==="line") {
        const [x,y]=e.points[0];
        const xs=e.points.map(p=>p[0]),ys=e.points.map(p=>p[1]);
        return shape(e.arrow?"arrow":"line",i,x,y,Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),{
          strokeColor:e.ink,strokeStyle:e.dashed?"dashed":"solid",strokeWidth:2,
          points:e.points.map(([tx,ty])=>[tx-x,ty-y]),lastCommittedPoint:null,startBinding:null,endBinding:null,startArrowhead:null,endArrowhead:e.arrow?"arrow":null,elbowed:false,
        });
      }
      if(!e.text) return [];
      return shape("text",i,e.x,e.y,e.w,e.fs*1.25*e.text.split("\n").length,{
        fontSize:e.fs,fontFamily:e.mono?3:2,text:e.text,originalText:e.text,textAlign:"left",
        verticalAlign:"top",containerId:null,autoResize:false,lineHeight:1.25,strokeColor:e.ink,
      });
    }),
    appState:{viewBackgroundColor:colors.paper,gridModeEnabled:false},
    files:{},
  };
}
