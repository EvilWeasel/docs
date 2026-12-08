import { useEffect, useRef, useState } from "react";
import type { ExcalidrawImperativeAPI, ExcalidrawInitialDataState } from "@excalidraw/excalidraw/types";
import "./diagram.css";

type Editor = typeof import("@excalidraw/excalidraw").Excalidraw;
type Loaded = {
  Editor: Editor;
  Menu: typeof import("@excalidraw/excalidraw").MainMenu;
  initialData: ExcalidrawInitialDataState;
};
type Props = { title: string; description: string; preview: string; compactPreview: string; source: string; assetPath: string; dimensions: { landscape: number; portrait: number } };

export default function ExcalidrawDiagram({ title, description, preview, compactPreview, source, assetPath, dimensions }: Props) {
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [loaded, setLoaded] = useState<Loaded>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const viewRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const fitted = useRef(false);

  // The static preview is ready before the visible island has handlers.
  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!open || loaded) return;
    const abort = new AbortController();
    const sceneUrl = window.matchMedia("(max-width: 39em)").matches
      ? source.replace(/\.excalidraw$/, "-compact.excalidraw")
      : source;
    const browser = window as Window & { EXCALIDRAW_ASSET_PATH?: string };
    browser.EXCALIDRAW_ASSET_PATH = new URL(assetPath, window.location.origin).href;
    Promise.all([
      import("@excalidraw/excalidraw"),
      import("@excalidraw/excalidraw/index.css"),
      fetch(sceneUrl, { signal: abort.signal }).then(async (response) => {
        if (!response.ok) throw new Error("Scene unavailable");
        const scene: ExcalidrawInitialDataState & { type?: string } = await response.json();
        if (scene.type !== "excalidraw" || !scene.elements?.length) throw new Error("Invalid scene");
        return { ...scene, scrollToContent: true };
      }),
    ]).then(
      ([{ Excalidraw, MainMenu }, , initialData]) => {
        if (!abort.signal.aborted) setLoaded({ Editor: Excalidraw, Menu: MainMenu, initialData });
      },
      () => {
        if (!abort.signal.aborted) setFailed(true);
      },
    );
    return () => abort.abort();
  }, [open, loaded, attempt, source, assetPath]);

  function fit() {
    const api = apiRef.current;
    api?.scrollToContent(undefined, {
      fitToViewport: true,
      viewportZoomFactor: 0.9,
      maxZoom: 1,
      canvasOffsets: viewRef.current?.querySelector(".excalidraw--mobile") ? { bottom: 72 } : {},
    });
  }
  function zoomBy(factor: number) {
    const api = apiRef.current;
    if (!api) return;
    const { width, height, zoom, scrollX, scrollY } = api.getAppState();
    const next = Math.min(3, Math.max(0.1, zoom.value * factor));
    api.updateScene({
      appState: {
        zoom: { value: next as typeof zoom.value },
        scrollX: scrollX + width / (2 * next) - width / (2 * zoom.value),
        scrollY: scrollY + height / (2 * next) - height / (2 * zoom.value),
      },
    });
  }
  function toggle() {
    if (open) {
      fitted.current = false;
      apiRef.current = null;
      setReady(false);
      setOpen(false);
      toggleRef.current?.focus();
    } else {
      setFailed(false);
      setOpen(true);
      requestAnimationFrame(() => viewRef.current?.focus({ preventScroll: true }));
    }
  }

  return (
    <figure className={dimensions.portrait >= 600 ? "lesson-diagram lesson-diagram--tall" : "lesson-diagram"}>
      <figcaption className="lesson-diagram__caption">
        <span className="lesson-diagram__label">EXCALIDRAW · LERNDIAGRAMM</span>
        <strong>{title}</strong>
        <p>{description}</p>
      </figcaption>
      <section
        ref={viewRef}
        tabIndex={-1}
        className="lesson-diagram__surface"
        aria-label={`Diagrammansicht: ${title}`}
      >
        {(!open || !loaded) && (
          <picture>
            <source media="(max-width: 39em)" srcSet={compactPreview} width={360} height={dimensions.portrait} />
            <img src={preview} width={780} height={dimensions.landscape} loading="lazy" decoding="async" alt={description} />
          </picture>
        )}
        {open && !loaded && !failed && <p className="lesson-diagram__message" role="status">Interaktive Ansicht wird geladen …</p>}
        {open && failed && (
          <div className="lesson-diagram__message">
            <p role="alert">Die interaktive Ansicht konnte nicht geladen werden. Die Vorschau und der Download bleiben verfügbar.</p>
            <button type="button" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }}>Erneut versuchen</button>
          </div>
        )}
        {open && loaded && (
          <div className="lesson-diagram__editor">
            <loaded.Editor
              initialData={loaded.initialData}
              excalidrawAPI={(api) => { apiRef.current = api; }}
              onChange={(elements, appState) => {
                if (!fitted.current && !appState.isLoading && elements.length) {
                  fitted.current = true;
                  requestAnimationFrame(() => { fit(); if (apiRef.current) setReady(true); });
                }
              }}
              langCode="de-DE"
              viewModeEnabled
              handleKeyboardGlobally={false}
              detectScroll={true}
              validateEmbeddable={false}
              aiEnabled={false}
              UIOptions={{ canvasActions: { loadScene: false, saveToActiveFile: false, export: false } }}
            >
              <loaded.Menu />
            </loaded.Editor>
          </div>
        )}
      </section>
      <div className="lesson-diagram__toolbar">
        <button ref={toggleRef} type="button" className="lesson-diagram__primary" onClick={toggle} aria-expanded={open} disabled={!hydrated}>
          {open ? "Vorschau zeigen" : "Interaktiv ansehen"}
        </button>
        {ready && (
          <div className="lesson-diagram__zoom" role="group" aria-label="Diagrammzoom">
            <button type="button" aria-label="Verkleinern" onClick={() => zoomBy(1 / 1.25)}>−</button>
            <button type="button" onClick={fit}>Einpassen</button>
            <button type="button" aria-label="Vergrößern" onClick={() => zoomBy(1.25)}>+</button>
          </div>
        )}
        <a href={source} download>Excalidraw-Datei laden</a>
      </div>
    </figure>
  );
}
