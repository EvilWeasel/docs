// Teaching-specific scene data. Coordinates are deliberately separate for
// landscape and portrait so the latter remains readable instead of scaling down.
export const firewall = {
  id: "firewall-flow",
  name: "Vom Client bis zum Webdienst",
  description: "Ein neues TCP-SYN passiert die Eingangsregel oder wird verworfen. Ein passender Listener antwortet mit SYN-ACK; ohne Listener ist RST üblich.",
  size: { width: 780, height: 383 },
  nodes: [
    [24, 164, 156, 82, "Client", "SYN · TCP 8080", "blue"],
    [223, 164, 152, 82, "Firewall", "Eingangsregeln", "violet"],
    [427, 164, 150, 82, "Socket", "IP + Port", "blue"],
    [612, 84, 150, 80, "Listener", "SYN-ACK", "green"],
    [612, 244, 150, 80, "Kein Listener", "RST", "red"],
    [223, 288, 152, 78, "Drop", "Keine Antwort", "red"],
  ],
  arrows: [[183,205,216,205],[378,205,420,205],[582,189,606,127],[582,220,606,281],[299,250,299,282]],
  annotations: [[398,181,"Allow"]],
};
firewall.compact = {
  ...firewall, size: { width: 360, height: 487 }, name: "TCP: Firewall und Socket", headingSize: 21, nodeTitleSize: 18, nodeSubSize: 14,
  nodes: [
    [19,69,166,77,"Client","SYN · TCP 8080","blue"],
    [19,176,166,77,"Firewall","Eingangsregeln","violet"],
    [19,289,166,77,"Socket","IP + Port","blue"],
    [19,406,148,72,"Listener","SYN-ACK","green"],
    [193,406,148,72,"Kein Listener","RST","red"],
    [200,289,141,77,"Drop","Keine Antwort","red"],
  ],
  arrows: [[102,150,102,171],[102,258,102,283],[158,257,235,283],[84,371,84,400],[158,371,229,401]],
  annotations: [[62,263,"Allow"]],
};

export const gitObjects = {
  id: "git-objects",
  name: "Git: Branch, Commit und Inhalt",
  description: "main referenziert Commit B; dieser referenziert den Parent A und den Root-Tree. Der Tree verbindet README.md mit dem Blob, der die Dateibytes enthält.",
  size: { width: 780, height: 387 },
  nodes: [
    [25,118,152,82,"main","Bewegliche Ref","violet"],
    [239,118,155,82,"Commit B","Snapshot + Parent","blue"],
    [490,118,155,82,"Commit A","Älterer Snapshot","blue"],
    [239,267,155,82,"Tree","Dateinamen","violet"],
    [490,267,155,82,"Blob","Dateibytes","green"],
  ],
  arrows: [[180,159,231,159],[400,159,483,159],[316,205,316,260],[400,308,483,308]],
  annotations: [[443,133,"parent"],[443,282,"README.md"],[358,222,"root tree"]],
};
gitObjects.compact = {
  ...gitObjects, name: "Git: Commit und Inhalt", size: { width: 360,height: 487 }, headingSize: 21, nodeTitleSize: 18, nodeSubSize: 14,
  nodes: [
    [22,69,146,76,"main","Bewegliche Ref","violet"],
    [22,176,146,76,"Commit B","Snapshot + Parent","blue"],
    [199,176,137,76,"Commit A","Älterer Snapshot","blue"],
    [22,289,146,76,"Tree","Dateinamen","violet"],
    [22,403,146,76,"Blob","Dateibytes","green"],
  ],
  arrows: [[95,149,95,170],[174,214,193,214],[95,257,95,283],[95,371,95,397]],
  annotations: [[185,152,"parent"],[137,262,"root tree"],[146,376,"README.md"]],
};
