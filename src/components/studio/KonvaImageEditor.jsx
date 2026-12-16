"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Stage,
  Layer,
  Rect,
  Circle,
  Line,
  Text,
  Image as KonvaImage,
  Transformer,
} from "react-konva";
import Konva from "konva";
import {
  Type,
  Shapes,
  Palette,
  Layers as LayersIcon,
  Sliders,
  Download,
  Save,
  Undo2,
  Redo2,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  ImagePlus,
  Sparkles,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
} from "lucide-react";

const RATIOS = [
  { id: "1:1", label: "Square (1:1)", w: 540, h: 540 },
  { id: "4:5", label: "Portrait (4:5)", w: 480, h: 600 },
  { id: "9:16", label: "Story / Reel (9:16)", w: 360, h: 640 },
  { id: "16:9", label: "Landscape (16:9)", w: 640, h: 360 },
];

const FONTS = [
  "Inter",
  "Georgia",
  "Playfair Display",
  "Montserrat",
  "Trebuchet MS",
  "Courier New",
  "Impact",
];

const GRADIENT_PRESETS = [
  { name: "Warm Cream", colors: ["#FAF9F5", "#EFE8DC"] },
  { name: "Espresso", colors: ["#1C1917", "#44403C"] },
  { name: "Sunset", colors: ["#F97316", "#DB2777"] },
  { name: "Ocean", colors: ["#0F172A", "#0EA5E9"] },
  { name: "Forest", colors: ["#064E3B", "#10B981"] },
  { name: "Royal", colors: ["#312E81", "#7C3AED"] },
];

function useLoadedImage(url) {
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!url) {
      setImage(null);
      return;
    }
    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!cancelled) setImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setImage(null);
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);

  return image;
}

function BackgroundImageNode({
  url,
  width,
  height,
  fit,
  brightness,
  contrast,
  blur,
  grayscale,
}) {
  const img = useLoadedImage(url);
  const imgRef = useRef(null);

  useEffect(() => {
    const node = imgRef.current;
    if (!node || !img) return;
    const activeFilters = [];
    if (brightness !== 0) activeFilters.push(Konva.Filters.Brighten);
    if (contrast !== 0) activeFilters.push(Konva.Filters.Contrast);
    if (blur > 0) activeFilters.push(Konva.Filters.Blur);
    if (grayscale) activeFilters.push(Konva.Filters.Grayscale);

    node.filters(activeFilters);
    if (activeFilters.length > 0) {
      try {
        node.cache();
      } catch {
        // Ignore cache error if image lacks CORS headers
      }
    } else {
      node.clearCache();
    }
    node.getLayer()?.batchDraw();
  }, [img, brightness, contrast, blur, grayscale, width, height, fit]);

  if (!img) return null;

  const imgRatio = img.width / img.height;
  const stageRatio = width / height;
  let drawW = width;
  let drawH = height;
  let drawX = 0;
  let drawY = 0;

  if (fit === "cover") {
    if (imgRatio > stageRatio) {
      drawH = height;
      drawW = height * imgRatio;
      drawX = (width - drawW) / 2;
    } else {
      drawW = width;
      drawH = width / imgRatio;
      drawY = (height - drawH) / 2;
    }
  } else {
    if (imgRatio > stageRatio) {
      drawW = width;
      drawH = width / imgRatio;
      drawY = (height - drawH) / 2;
    } else {
      drawH = height;
      drawW = height * imgRatio;
      drawX = (width - drawW) / 2;
    }
  }

  return (
    <KonvaImage
      ref={imgRef}
      image={img}
      x={drawX}
      y={drawY}
      width={drawW}
      height={drawH}
      brightness={brightness}
      contrast={contrast}
      blurRadius={blur}
      listening={false}
    />
  );
}

function ImageLayerNode({
  layer,
  isSelected,
  onSelect,
  onChange,
  registerRef,
}) {
  const img = useLoadedImage(layer.src);
  if (!img) return null;

  return (
    <KonvaImage
      ref={(node) => registerRef(layer.id, node)}
      image={img}
      x={layer.x}
      y={layer.y}
      width={layer.width}
      height={layer.height}
      rotation={layer.rotation || 0}
      opacity={layer.opacity ?? 1}
      draggable={!layer.locked}
      visible={layer.visible !== false}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) =>
        onChange({ x: Math.round(e.target.x()), y: Math.round(e.target.y()) })
      }
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          width: Math.max(24, Math.round(node.width() * scaleX)),
          height: Math.max(24, Math.round(node.height() * scaleY)),
          rotation: Math.round(node.rotation()),
        });
      }}
    />
  );
}

export default function KonvaImageEditor({
  initialImageUrl = "",
  initialProjectState = null,
  incomingOverlay = null,
  saving = false,
  onSaveProject,
}) {
  const [ratioId, setRatioId] = useState("1:1");
  const ratio = RATIOS.find((r) => r.id === ratioId) || RATIOS[0];

  const [activeTool, setActiveTool] = useState("design");
  const [bgColor, setBgColor] = useState("#FAF9F5");
  const [bgGradient, setBgGradient] = useState(null);
  const [bgImageUrl, setBgImageUrl] = useState(initialImageUrl || "");
  const [bgFit, setBgFit] = useState("cover");
  const [overlayColor, setOverlayColor] = useState("#000000");
  const [overlayOpacity, setOverlayOpacity] = useState(0);

  // Image filter state
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [blur, setBlur] = useState(0);
  const [grayscale, setGrayscale] = useState(false);

  const [layers, setLayers] = useState(() =>
    initialImageUrl
      ? []
      : [
          {
            id: "headline-1",
            type: "text",
            name: "Headline",
            text: "Weekend Launch Offer",
            x: 48,
            y: 120,
            width: 440,
            fontSize: 38,
            fontFamily: "Inter",
            fontStyle: "bold",
            fill: "#18181B",
            align: "left",
            letterSpacing: 0,
            lineHeight: 1.2,
            opacity: 1,
            shadow: false,
            rotation: 0,
            visible: true,
            locked: false,
          },
          {
            id: "sub-1",
            type: "text",
            name: "Subheading",
            text: "Crafted automatically with GO Studio",
            x: 48,
            y: 190,
            width: 440,
            fontSize: 18,
            fontFamily: "Inter",
            fontStyle: "normal",
            fill: "#C25E3E",
            align: "left",
            letterSpacing: 0,
            lineHeight: 1.4,
            opacity: 1,
            shadow: false,
            rotation: 0,
            visible: true,
            locked: false,
          },
        ],
  );

  // Load a saved project or reset for a brand-new project
  useEffect(() => {
    if (!initialProjectState) return;
    setRatioId(initialProjectState.ratioId || "1:1");
    setBgColor(initialProjectState.bgColor || "#FAF9F5");
    setBgGradient(initialProjectState.bgGradient || null);
    setBgImageUrl(initialProjectState.bgImageUrl || "");
    setBgFit(initialProjectState.bgFit || "cover");
    setOverlayColor(initialProjectState.overlayColor || "#000000");
    setOverlayOpacity(initialProjectState.overlayOpacity ?? 0);
    setBrightness(initialProjectState.filters?.brightness ?? 0);
    setContrast(initialProjectState.filters?.contrast ?? 0);
    setBlur(initialProjectState.filters?.blur ?? 0);
    setGrayscale(Boolean(initialProjectState.filters?.grayscale));
    setLayers(
      Array.isArray(initialProjectState.layers)
        ? initialProjectState.layers
        : [],
    );
    setSelectedId(null);
    setHistory([]);
    setFuture([]);
  }, [initialProjectState]);

  // Drop an extra image from the Workspace Assets bar onto the canvas
  useEffect(() => {
    if (!incomingOverlay?.url) return;
    const id = `img-${Date.now()}`;
    setLayers((prev) => [
      ...prev,
      {
        id,
        type: "image",
        name: incomingOverlay.name || "Extra Image",
        src: incomingOverlay.url,
        x: 60,
        y: 60,
        width: 180,
        height: 180,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
      },
    ]);
    setSelectedId(id);
  }, [incomingOverlay]);

  const [selectedId, setSelectedId] = useState(null);
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);

  const stageRef = useRef(null);
  const transformerRef = useRef(null);
  const shapeRefs = useRef({});

  // Sync when user clicks a different slide in the Post Media gallery
  useEffect(() => {
    if (initialImageUrl) {
      setBgImageUrl(initialImageUrl);
      // Clear default placeholder text when a real generated slide is loaded
      setLayers((prev) =>
        prev.length === 2 &&
        prev[0].id === "headline-1" &&
        prev[1].id === "sub-1"
          ? []
          : prev,
      );
      setSelectedId(null);
    }
  }, [initialImageUrl]);

  const registerRef = useCallback((id, node) => {
    if (node) shapeRefs.current[id] = node;
    else delete shapeRefs.current[id];
  }, []);

  // Attach Konva Transformer to selected unlocked node
  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    const selectedLayer = layers.find((l) => l.id === selectedId);
    const node = selectedId ? shapeRefs.current[selectedId] : null;
    if (
      node &&
      selectedLayer &&
      !selectedLayer.locked &&
      selectedLayer.visible !== false
    ) {
      tr.nodes([node]);
    } else {
      tr.nodes([]);
    }
    tr.getLayer()?.batchDraw();
  }, [selectedId, layers]);

  const commitLayers = useCallback((updater) => {
    setLayers((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      setHistory((h) => [...h.slice(-24), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setFuture((f) => [layers, ...f.slice(0, 24)]);
    setHistory((h) => h.slice(0, -1));
    setLayers(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h.slice(-24), layers]);
    setFuture((f) => f.slice(1));
    setLayers(next);
  };

  const selectedLayer = layers.find((l) => l.id === selectedId) || null;

  const updateLayer = (id, patch) => {
    commitLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    );
  };

  const addTextPreset = (preset) => {
    const id = `txt-${Date.now()}`;
    const base = {
      id,
      type: "text",
      x: 40,
      y: Math.round(ratio.h * 0.35),
      width: ratio.w - 80,
      fontFamily: "Inter",
      align: "left",
      letterSpacing: 0,
      lineHeight: 1.25,
      opacity: 1,
      shadow: Boolean(bgImageUrl),
      rotation: 0,
      visible: true,
      locked: false,
    };

    const variants = {
      heading: {
        name: "Heading",
        text: "Your Bold Headline",
        fontSize: 40,
        fontStyle: "bold",
        fill: bgImageUrl ? "#FFFFFF" : "#18181B",
      },
      subheading: {
        name: "Subheading",
        text: "Add a crisp supporting subhead here",
        fontSize: 22,
        fontStyle: "normal",
        fill: bgImageUrl ? "#F4F4F5" : "#52525B",
      },
      body: {
        name: "Body Copy",
        text: "Short, readable copy that drives action.",
        fontSize: 16,
        fontStyle: "normal",
        fill: bgImageUrl ? "#E4E4E7" : "#3F3F46",
      },
      cta: {
        name: "CTA Label",
        text: "SHOP NOW →",
        fontSize: 16,
        fontStyle: "bold",
        fill: "#FFFFFF",
        align: "center",
        width: 180,
        x: Math.round((ratio.w - 180) / 2),
        y: ratio.h - 90,
      },
    };

    commitLayers((prev) => [...prev, { ...base, ...variants[preset] }]);
    setSelectedId(id);
  };

  const addShape = (shapeType) => {
    const id = `shp-${Date.now()}`;
    let newLayer;
    if (shapeType === "rect") {
      newLayer = {
        id,
        type: "rect",
        name: "Rectangle",
        x: 60,
        y: 60,
        width: 220,
        height: 120,
        fill: "#EA580C",
        stroke: "#FFFFFF",
        strokeWidth: 0,
        cornerRadius: 12,
        opacity: 0.9,
        rotation: 0,
        visible: true,
        locked: false,
      };
    } else if (shapeType === "pill") {
      newLayer = {
        id,
        type: "rect",
        name: "CTA Pill",
        x: Math.round((ratio.w - 190) / 2),
        y: ratio.h - 105,
        width: 190,
        height: 48,
        fill: "#EA580C",
        stroke: "#FFFFFF",
        strokeWidth: 0,
        cornerRadius: 24,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
      };
    } else if (shapeType === "circle") {
      newLayer = {
        id,
        type: "circle",
        name: "Circle",
        x: Math.round(ratio.w / 2),
        y: Math.round(ratio.h / 2),
        radius: 65,
        fill: "#F59E0B",
        stroke: "#FFFFFF",
        strokeWidth: 0,
        opacity: 0.85,
        rotation: 0,
        visible: true,
        locked: false,
      };
    } else {
      newLayer = {
        id,
        type: "line",
        name: "Accent Divider",
        x: 48,
        y: Math.round(ratio.h / 2),
        width: 140,
        stroke: "#EA580C",
        strokeWidth: 5,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
      };
    }

    commitLayers((prev) => [...prev, newLayer]);
    setSelectedId(id);
  };

  const handleAddOverlayImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const id = `img-${Date.now()}`;
      commitLayers((prev) => [
        ...prev,
        {
          id,
          type: "image",
          name: file.name.slice(0, 20),
          src: reader.result,
          x: 40,
          y: 40,
          width: 140,
          height: 140,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
        },
      ]);
      setSelectedId(id);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const duplicateSelected = () => {
    if (!selectedLayer) return;
    const copy = {
      ...selectedLayer,
      id: `${selectedLayer.type}-${Date.now()}`,
      name: `${selectedLayer.name} Copy`,
      x: (selectedLayer.x || 0) + 18,
      y: (selectedLayer.y || 0) + 18,
    };
    commitLayers((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  const deleteLayer = (id) => {
    commitLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const moveLayer = (id, dir) => {
    commitLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx < 0) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const alignSelected = (axis) => {
    if (!selectedLayer) return;
    if (axis === "h") {
      const w = selectedLayer.width || (selectedLayer.radius ? 0 : 120);
      const x =
        selectedLayer.type === "circle"
          ? Math.round(ratio.w / 2)
          : Math.round((ratio.w - w) / 2);
      updateLayer(selectedLayer.id, { x });
    } else {
      const h = selectedLayer.height || (selectedLayer.radius ? 0 : 40);
      const y =
        selectedLayer.type === "circle"
          ? Math.round(ratio.h / 2)
          : Math.round((ratio.h - h) / 2);
      updateLayer(selectedLayer.id, { y });
    }
  };

  const handleExport = (mime = "image/png", ext = "png") => {
    setSelectedId(null);
    setTimeout(() => {
      if (!stageRef.current) return;
      try {
        const uri = stageRef.current.toDataURL({
          pixelRatio: 2,
          mimeType: mime,
          quality: 0.95,
        });
        const a = document.createElement("a");
        a.download = `go-studio-${ratioId.replace(":", "x")}-${Date.now()}.${ext}`;
        a.href = uri;
        a.click();
      } catch (err) {
        alert("Export failed (check image CORS settings): " + err.message);
      }
    }, 60);
  };

  const handleSave = () => {
    const projectData = {
      ratioId,
      bgColor,
      bgGradient,
      bgImageUrl,
      bgFit,
      overlayColor,
      overlayOpacity,
      filters: { brightness, contrast, blur, grayscale },
      layers,
    };

    // Hide selection handles before capturing the final PNG
    setSelectedId(null);
    setTimeout(async () => {
      let pngBlob = null;
      if (stageRef.current) {
        try {
          const dataUrl = stageRef.current.toDataURL({
            pixelRatio: 2,
            mimeType: "image/png",
          });
          const res = await fetch(dataUrl);
          pngBlob = await res.blob();
        } catch (err) {
          console.warn("Canvas PNG export skipped:", err);
        }
      }
      onSaveProject?.(projectData, pngBlob);
    }, 60);
  };

  const toggleFontStyle = (flag) => {
    if (!selectedLayer) return;
    const current = selectedLayer.fontStyle || "normal";
    const isBold = current.includes("bold");
    const isItalic = current.includes("italic");
    const nextBold = flag === "bold" ? !isBold : isBold;
    const nextItalic = flag === "italic" ? !isItalic : isItalic;
    const next =
      [nextBold ? "bold" : "", nextItalic ? "italic" : ""]
        .filter(Boolean)
        .join(" ") || "normal";
    updateLayer(selectedLayer.id, { fontStyle: next });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left + Center: Top Bar + Interactive Canvas */}
      <div className="lg:col-span-8 ds-panel p-4 space-y-4">
        {/* Ratio + Action Toolbar */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {RATIOS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRatioId(r.id)}
                className={
                  ratioId === r.id
                    ? "ds-btn ds-btn-primary text-[11px] px-2.5 py-1.5"
                    : "ds-btn text-[11px] px-2.5 py-1.5"
                }
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Undo"
              className="ds-btn px-2 py-1.5 text-xs disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              title="Redo"
              className="ds-btn px-2 py-1.5 text-xs disabled:opacity-40"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            {selectedLayer && (
              <>
                <button
                  type="button"
                  onClick={() => alignSelected("h")}
                  title="Center Horizontally"
                  className="ds-btn px-2 py-1.5 text-xs"
                >
                  <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => alignSelected("v")}
                  title="Center Vertically"
                  className="ds-btn px-2 py-1.5 text-xs"
                >
                  <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={duplicateSelected}
                  title="Duplicate Layer"
                  className="ds-btn px-2 py-1.5 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => handleExport("image/png", "png")}
              className="ds-btn text-xs px-2.5 py-1.5"
            >
              <Download className="h-3.5 w-3.5" /> PNG
            </button>
            <button
              type="button"
              onClick={() => handleExport("image/jpeg", "jpg")}
              className="ds-btn text-xs px-2.5 py-1.5"
            >
              JPG
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="ds-btn ds-btn-primary text-xs px-3 py-1.5 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />{" "}
              {saving ? "Saving..." : "Save & Apply"}
            </button>
          </div>
        </div>

        {/* Canvas Viewport */}
        <div
          className="rounded-xl p-4 flex items-center justify-center overflow-auto"
          style={{ background: "var(--well)", minHeight: 520 }}
        >
          <div
            className="shadow-xl rounded-md overflow-hidden"
            style={{ width: ratio.w, height: ratio.h }}
          >
            <Stage
              ref={stageRef}
              width={ratio.w}
              height={ratio.h}
              onMouseDown={(e) => {
                if (
                  e.target === e.target.getStage() ||
                  e.target.name() === "bg-rect"
                ) {
                  setSelectedId(null);
                }
              }}
            >
              <Layer>
                {/* Background Fill or Gradient */}
                <Rect
                  name="bg-rect"
                  x={0}
                  y={0}
                  width={ratio.w}
                  height={ratio.h}
                  fill={bgGradient ? undefined : bgColor}
                  fillLinearGradientStartPoint={
                    bgGradient ? { x: 0, y: 0 } : undefined
                  }
                  fillLinearGradientEndPoint={
                    bgGradient ? { x: ratio.w, y: ratio.h } : undefined
                  }
                  fillLinearGradientColorStops={
                    bgGradient
                      ? [0, bgGradient[0], 1, bgGradient[1]]
                      : undefined
                  }
                />

                {/* Loaded Slide / Background Photo */}
                {bgImageUrl && (
                  <BackgroundImageNode
                    url={bgImageUrl}
                    width={ratio.w}
                    height={ratio.h}
                    fit={bgFit}
                    brightness={brightness}
                    contrast={contrast}
                    blur={blur}
                    grayscale={grayscale}
                  />
                )}

                {/* Tint / Readability Overlay */}
                {overlayOpacity > 0 && (
                  <Rect
                    x={0}
                    y={0}
                    width={ratio.w}
                    height={ratio.h}
                    fill={overlayColor}
                    opacity={overlayOpacity}
                    listening={false}
                  />
                )}

                {/* User Editable Layers */}
                {layers.map((layer) => {
                  if (layer.visible === false) return null;

                  if (layer.type === "text") {
                    return (
                      <Text
                        key={layer.id}
                        ref={(node) => registerRef(layer.id, node)}
                        text={layer.text}
                        x={layer.x}
                        y={layer.y}
                        width={layer.width}
                        fontSize={layer.fontSize}
                        fontFamily={layer.fontFamily || "Inter"}
                        fontStyle={layer.fontStyle || "normal"}
                        fill={layer.fill}
                        align={layer.align || "left"}
                        letterSpacing={layer.letterSpacing || 0}
                        lineHeight={layer.lineHeight || 1.25}
                        opacity={layer.opacity ?? 1}
                        rotation={layer.rotation || 0}
                        shadowColor={layer.shadow ? "#000000" : undefined}
                        shadowBlur={layer.shadow ? 12 : 0}
                        shadowOpacity={layer.shadow ? 0.65 : 0}
                        shadowOffsetY={layer.shadow ? 3 : 0}
                        draggable={!layer.locked}
                        onClick={() => setSelectedId(layer.id)}
                        onTap={() => setSelectedId(layer.id)}
                        onDragEnd={(e) =>
                          updateLayer(layer.id, {
                            x: Math.round(e.target.x()),
                            y: Math.round(e.target.y()),
                          })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          node.scaleX(1);
                          node.scaleY(1);
                          updateLayer(layer.id, {
                            x: Math.round(node.x()),
                            y: Math.round(node.y()),
                            width: Math.max(
                              40,
                              Math.round(node.width() * scaleX),
                            ),
                            rotation: Math.round(node.rotation()),
                          });
                        }}
                      />
                    );
                  }

                  if (layer.type === "rect") {
                    return (
                      <Rect
                        key={layer.id}
                        ref={(node) => registerRef(layer.id, node)}
                        x={layer.x}
                        y={layer.y}
                        width={layer.width}
                        height={layer.height}
                        fill={layer.fill}
                        stroke={layer.stroke}
                        strokeWidth={layer.strokeWidth || 0}
                        cornerRadius={layer.cornerRadius || 0}
                        opacity={layer.opacity ?? 1}
                        rotation={layer.rotation || 0}
                        draggable={!layer.locked}
                        onClick={() => setSelectedId(layer.id)}
                        onTap={() => setSelectedId(layer.id)}
                        onDragEnd={(e) =>
                          updateLayer(layer.id, {
                            x: Math.round(e.target.x()),
                            y: Math.round(e.target.y()),
                          })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scaleX(1);
                          node.scaleY(1);
                          updateLayer(layer.id, {
                            x: Math.round(node.x()),
                            y: Math.round(node.y()),
                            width: Math.max(
                              20,
                              Math.round(node.width() * scaleX),
                            ),
                            height: Math.max(
                              12,
                              Math.round(node.height() * scaleY),
                            ),
                            rotation: Math.round(node.rotation()),
                          });
                        }}
                      />
                    );
                  }

                  if (layer.type === "circle") {
                    return (
                      <Circle
                        key={layer.id}
                        ref={(node) => registerRef(layer.id, node)}
                        x={layer.x}
                        y={layer.y}
                        radius={layer.radius}
                        fill={layer.fill}
                        stroke={layer.stroke}
                        strokeWidth={layer.strokeWidth || 0}
                        opacity={layer.opacity ?? 1}
                        draggable={!layer.locked}
                        onClick={() => setSelectedId(layer.id)}
                        onTap={() => setSelectedId(layer.id)}
                        onDragEnd={(e) =>
                          updateLayer(layer.id, {
                            x: Math.round(e.target.x()),
                            y: Math.round(e.target.y()),
                          })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scale = Math.max(node.scaleX(), node.scaleY());
                          node.scaleX(1);
                          node.scaleY(1);
                          updateLayer(layer.id, {
                            x: Math.round(node.x()),
                            y: Math.round(node.y()),
                            radius: Math.max(
                              10,
                              Math.round(layer.radius * scale),
                            ),
                          });
                        }}
                      />
                    );
                  }

                  if (layer.type === "line") {
                    return (
                      <Line
                        key={layer.id}
                        ref={(node) => registerRef(layer.id, node)}
                        x={layer.x}
                        y={layer.y}
                        points={[0, 0, layer.width || 140, 0]}
                        stroke={layer.stroke}
                        strokeWidth={layer.strokeWidth || 4}
                        lineCap="round"
                        opacity={layer.opacity ?? 1}
                        rotation={layer.rotation || 0}
                        draggable={!layer.locked}
                        onClick={() => setSelectedId(layer.id)}
                        onTap={() => setSelectedId(layer.id)}
                        onDragEnd={(e) =>
                          updateLayer(layer.id, {
                            x: Math.round(e.target.x()),
                            y: Math.round(e.target.y()),
                          })
                        }
                      />
                    );
                  }

                  if (layer.type === "image") {
                    return (
                      <ImageLayerNode
                        key={layer.id}
                        layer={layer}
                        isSelected={selectedId === layer.id}
                        onSelect={() => setSelectedId(layer.id)}
                        onChange={(patch) => updateLayer(layer.id, patch)}
                        registerRef={registerRef}
                      />
                    );
                  }

                  return null;
                })}

                <Transformer
                  ref={transformerRef}
                  rotateEnabled
                  borderStroke="#EA580C"
                  anchorStroke="#EA580C"
                  anchorFill="#FFFFFF"
                  anchorSize={8}
                />
              </Layer>
            </Stage>
          </div>
        </div>
      </div>

      {/* Right Panel: Canva-style Tool Tabs & Inspector */}
      <div className="lg:col-span-4 ds-panel p-4 space-y-4">
        {/* Tool Tabs */}
        <div
          className="grid grid-cols-5 gap-1 p-1 rounded-lg"
          style={{ background: "var(--well)" }}
        >
          {[
            { id: "design", icon: Palette, label: "BG" },
            { id: "text", icon: Type, label: "Text" },
            { id: "elements", icon: Shapes, label: "Shapes" },
            { id: "filters", icon: Sliders, label: "Filter" },
            { id: "layers", icon: LayersIcon, label: "Layers" },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className="flex flex-col items-center justify-center py-1.5 rounded-md text-[10px] font-medium transition"
                style={{
                  background: active ? "var(--panel)" : "transparent",
                  color: active ? "var(--accent-text)" : "var(--muted)",
                }}
              >
                <Icon className="h-3.5 w-3.5 mb-0.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Background & Design */}
        {activeTool === "design" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-medium">Solid Background</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setBgGradient(null);
                    setBgColor(e.target.value);
                  }}
                  className="h-9 w-11 rounded border cursor-pointer"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => {
                    setBgGradient(null);
                    setBgColor(e.target.value);
                  }}
                  className="ds-input text-xs flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium">Gradient Presets</label>
              <div className="grid grid-cols-3 gap-2">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g.name}
                    type="button"
                    onClick={() => {
                      setBgImageUrl("");
                      setBgGradient(g.colors);
                    }}
                    className="h-10 rounded-lg border text-[10px] font-medium text-white shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, ${g.colors[0]}, ${g.colors[1]})`,
                    }}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>

            {bgImageUrl && (
              <div className="ds-well p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Slide Image Fit</span>
                  <button
                    type="button"
                    onClick={() => setBgImageUrl("")}
                    className="text-[11px] underline"
                    style={{ color: "var(--c-err)" }}
                  >
                    Remove Photo
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {["cover", "contain"].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setBgFit(mode)}
                      className={
                        bgFit === mode
                          ? "ds-btn ds-btn-primary text-xs capitalize"
                          : "ds-btn text-xs capitalize"
                      }
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">
                  Color Overlay (for text pop)
                </span>
                <span>{Math.round(overlayOpacity * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={overlayColor}
                  onChange={(e) => setOverlayColor(e.target.value)}
                  className="h-8 w-10 rounded border cursor-pointer"
                />
                <input
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.05}
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                  className="flex-1"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Text Presets */}
        {activeTool === "text" && (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => addTextPreset("heading")}
              className="ds-well w-full p-3 text-left hover:border-orange-400 transition"
            >
              <div className="text-lg font-bold">Add a Heading</div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                Bold display headline (40px)
              </div>
            </button>
            <button
              type="button"
              onClick={() => addTextPreset("subheading")}
              className="ds-well w-full p-3 text-left hover:border-orange-400 transition"
            >
              <div className="text-sm font-semibold">Add a Subheading</div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                Supporting line (22px)
              </div>
            </button>
            <button
              type="button"
              onClick={() => addTextPreset("body")}
              className="ds-well w-full p-3 text-left hover:border-orange-400 transition"
            >
              <div className="text-xs">Add Body Text</div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                Clean paragraph copy (16px)
              </div>
            </button>
            <button
              type="button"
              onClick={() => addTextPreset("cta")}
              className="ds-well w-full p-3 text-left hover:border-orange-400 transition"
            >
              <div
                className="text-xs font-bold"
                style={{ color: "var(--accent-text)" }}
              >
                Add CTA Label →
              </div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                Pairs with a CTA Pill shape
              </div>
            </button>
          </div>
        )}

        {/* TAB 3: Shapes & Logo Upload */}
        {activeTool === "elements" && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => addShape("rect")}
                className="ds-btn text-xs justify-center py-3"
              >
                Rectangle
              </button>
              <button
                type="button"
                onClick={() => addShape("pill")}
                className="ds-btn text-xs justify-center py-3"
              >
                CTA Pill Button
              </button>
              <button
                type="button"
                onClick={() => addShape("circle")}
                className="ds-btn text-xs justify-center py-3"
              >
                Circle Badge
              </button>
              <button
                type="button"
                onClick={() => addShape("line")}
                className="ds-btn text-xs justify-center py-3"
              >
                Accent Divider
              </button>
            </div>

            <label className="ds-btn ds-btn-primary w-full justify-center text-xs cursor-pointer py-2.5">
              <ImagePlus className="h-4 w-4" />
              <span>Add Brand Logo / Overlay Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAddOverlayImage}
                className="hidden"
              />
            </label>
          </div>
        )}

        {/* TAB 4: Photo Filters */}
        {activeTool === "filters" && (
          <div className="space-y-3">
            {!bgImageUrl ? (
              <div
                className="ds-well p-4 text-xs"
                style={{ color: "var(--muted)" }}
              >
                Click any generated slide above to load a photo, then adjust
                filters here.
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Brightness</span>
                    <span>{Math.round(brightness * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={-0.6}
                    max={0.6}
                    step={0.05}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Contrast</span>
                    <span>{contrast}</span>
                  </div>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    step={2}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Blur</span>
                    <span>{blur}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={blur}
                    onChange={(e) => setBlur(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <label className="flex items-center justify-between ds-well px-3 py-2 text-xs cursor-pointer">
                  <span>Black & White (Grayscale)</span>
                  <input
                    type="checkbox"
                    checked={grayscale}
                    onChange={(e) => setGrayscale(e.target.checked)}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setBrightness(0);
                    setContrast(0);
                    setBlur(0);
                    setGrayscale(false);
                  }}
                  className="ds-btn text-xs w-full justify-center"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Reset Filters
                </button>
              </>
            )}
          </div>
        )}

        {/* TAB 5: Layers Manager */}
        {activeTool === "layers" && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {layers.length === 0 ? (
              <div
                className="ds-well p-4 text-xs text-center"
                style={{ color: "var(--muted)" }}
              >
                No overlay layers yet. Add text, shapes, or a logo.
              </div>
            ) : (
              [...layers].reverse().map((l) => (
                <div
                  key={l.id}
                  onClick={() => setSelectedId(l.id)}
                  className="ds-well px-2.5 py-2 flex items-center justify-between gap-2 text-xs cursor-pointer"
                  style={{
                    borderColor:
                      selectedId === l.id ? "var(--accent)" : undefined,
                  }}
                >
                  <span className="truncate font-medium">
                    {l.name || l.type}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveLayer(l.id, 1);
                      }}
                      title="Bring Forward"
                      className="p-1 hover:opacity-75"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveLayer(l.id, -1);
                      }}
                      title="Send Backward"
                      className="p-1 hover:opacity-75"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateLayer(l.id, { visible: l.visible === false });
                      }}
                      className="p-1 hover:opacity-75"
                    >
                      {l.visible === false ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateLayer(l.id, { locked: !l.locked });
                      }}
                      className="p-1 hover:opacity-75"
                    >
                      {l.locked ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <Unlock className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteLayer(l.id);
                      }}
                      className="p-1"
                      style={{ color: "var(--c-err)" }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Dynamic Inspector for Currently Selected Layer */}
        {selectedLayer && (
          <div
            className="pt-3 border-t space-y-3"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--muted)" }}
              >
                Selected: {selectedLayer.name}
              </span>
              <button
                type="button"
                onClick={() => deleteLayer(selectedLayer.id)}
                className="p-1 rounded"
                style={{ color: "var(--c-err)" }}
                title="Delete Layer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {selectedLayer.type === "text" && (
              <>
                <textarea
                  rows={2}
                  value={selectedLayer.text}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, { text: e.target.value })
                  }
                  className="ds-input w-full text-xs"
                />

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={selectedLayer.fontFamily || "Inter"}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        fontFamily: e.target.value,
                      })
                    }
                    className="ds-input text-xs"
                  >
                    {FONTS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={10}
                    max={140}
                    value={selectedLayer.fontSize}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        fontSize: Number(e.target.value) || 16,
                      })
                    }
                    className="ds-input text-xs"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={selectedLayer.fill}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { fill: e.target.value })
                    }
                    className="h-8 w-10 rounded border cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => toggleFontStyle("bold")}
                    className={
                      (selectedLayer.fontStyle || "").includes("bold")
                        ? "ds-btn ds-btn-primary px-2 py-1.5"
                        : "ds-btn px-2 py-1.5"
                    }
                  >
                    <Bold className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFontStyle("italic")}
                    className={
                      (selectedLayer.fontStyle || "").includes("italic")
                        ? "ds-btn ds-btn-primary px-2 py-1.5"
                        : "ds-btn px-2 py-1.5"
                    }
                  >
                    <Italic className="h-3.5 w-3.5" />
                  </button>
                  {[
                    { id: "left", icon: AlignLeft },
                    { id: "center", icon: AlignCenter },
                    { id: "right", icon: AlignRight },
                  ].map((a) => {
                    const Icon = a.icon;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          updateLayer(selectedLayer.id, { align: a.id })
                        }
                        className={
                          selectedLayer.align === a.id
                            ? "ds-btn ds-btn-primary px-2 py-1.5"
                            : "ds-btn px-2 py-1.5"
                        }
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span>Text Drop Shadow</span>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedLayer.shadow)}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        shadow: e.target.checked,
                      })
                    }
                  />
                </label>
              </>
            )}

            {(selectedLayer.type === "rect" ||
              selectedLayer.type === "circle") && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px]">Fill Color</label>
                    <input
                      type="color"
                      value={selectedLayer.fill}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { fill: e.target.value })
                      }
                      className="h-8 w-full rounded border cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px]">Border Color</label>
                    <input
                      type="color"
                      value={selectedLayer.stroke || "#FFFFFF"}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          stroke: e.target.value,
                        })
                      }
                      className="h-8 w-full rounded border cursor-pointer"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px]">Border Width</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={selectedLayer.strokeWidth || 0}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          strokeWidth: Number(e.target.value) || 0,
                        })
                      }
                      className="ds-input text-xs w-full"
                    />
                  </div>
                  {selectedLayer.type === "rect" && (
                    <div className="space-y-1">
                      <label className="text-[11px]">Corner Radius</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={selectedLayer.cornerRadius || 0}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            cornerRadius: Number(e.target.value) || 0,
                          })
                        }
                        className="ds-input text-xs w-full"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedLayer.type === "line" && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px]">Line Color</label>
                  <input
                    type="color"
                    value={selectedLayer.stroke}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { stroke: e.target.value })
                    }
                    className="h-8 w-full rounded border cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px]">Thickness</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={selectedLayer.strokeWidth || 4}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        strokeWidth: Number(e.target.value) || 4,
                      })
                    }
                    className="ds-input text-xs w-full"
                  />
                </div>
              </div>
            )}

            {/* Opacity slider for any selected layer */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span>Layer Opacity</span>
                <span>{Math.round((selectedLayer.opacity ?? 1) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={selectedLayer.opacity ?? 1}
                onChange={(e) =>
                  updateLayer(selectedLayer.id, {
                    opacity: Number(e.target.value),
                  })
                }
                className="w-full"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
