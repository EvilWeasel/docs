import { useEffect, useState } from "react";
import "@excalidraw/excalidraw/index.css";

type DrawingEditor = typeof import("@excalidraw/excalidraw").Excalidraw;

export default function ExcalidrawWrapper() {
  const [Editor, setEditor] = useState<DrawingEditor>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    import("@excalidraw/excalidraw").then(
      ({ Excalidraw }) => {
        if (!cancelled) setEditor(() => Excalidraw);
      },
      () => {
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) return <p role="alert">Das Zeichenbrett konnte nicht geladen werden.</p>;
  if (!Editor) return <p role="status">Das Zeichenbrett wird geladen …</p>;

  return (
    <div style={{ height: "min(800px, 85dvh)", minHeight: "24rem" }}>
      <Editor />
    </div>
  );
}
