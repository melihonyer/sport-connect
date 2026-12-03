// Instagram hikâye kartı düzenleyicisi (takım / etkinlik "Hikâye" düğmesi).
// 2 Aralık 2026, Melih: Training Agents'taki paylaşım kartının karşılığı — kendi fotoğraf,
// parça başına renk, göster/gizle, joystick + sürükleyerek yer değiştirme, güvenli alan
// çizgisi ve 6 sn'lik MP4 video. Görsel de video da TARAYICIDA üretilir; fotoğraf sunucuya gitmez.
//
// Kart 1080×1920, Canvas 2D (rozet kartıyla aynı gerekçe: SVG taint yok). Çizim zamana bağlı
// (drawStory(ctx, s, t)): görsel videonun son karesidir. Video mediabunny (WebCodecs H.264 → MP4)
// ile kare kare üretilir — gerçek zamanlı değil, telefon meşgulse de kare düşmez. mediabunny yalnız
// "Videoyu hazırla"ya basılınca yüklenir. Videoyu yapamayan cihazda (eski Safari, Android uygulaması)
// video düğmesi görünmez.
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { X, Eye, EyeOff, RotateCcw, AlignLeft, AlignCenter, AlignRight, Video, Share2, Download, ImagePlus, Loader2, Link2, Check } from "lucide-react";
import tw from "./tailwind.config.js";

export const STORY_W = 1080, STORY_H = 1920;
const W = STORY_W, H = STORY_H;
const VIDEO_SECONDS = 6, VIDEO_FPS = 30;
const MAXW = 920;
const FONT = "MuuvStory, MuuvStoryGr, sans-serif";

// Renkler tek kaynaktan (tailwind.config.js). Kartta seçilebilen kurumsal palet.
const TC = tw.theme.extend.colors;
const STORY_COLORS = {
  deep: TC.brand[600], yellow: TC.pop[400], white: "#ffffff",
  carbon: TC.ink[900], ana1: TC.logo.teal, ana2: TC.logo.purple,
};
const COLOR_KEYS = Object.keys(STORY_COLORS);
const FLAT_BG = { deep: TC.brand[600], smoke: TC.smoke };

// Instagram/TikTok'un kendi düğmelerinin kapladığı yer (üstte profil satırı, altta yanıt kutusu).
// Yalnız önizlemede çizilir, görsele ve videoya girmez.
const SAFE = { top: 250, bottom: 380, side: 60 };

// ── Yazı tipi ─────────────────────────────────────────────
// Kendi sunucumuzdan, ayrı adla. Sitenin Google Fonts Montserrat'ı canvas'ta görünmüyordu
// (Chrome Times'a düşüyordu). Yunanca ayrı ailede: aynı adda "300 800" aralıklı yüz, Chrome
// canvas'ında 800'lük Türkçe harfleri (Ş, İ, Ğ) yedek yazı tipine düşürüyordu.
const STORY_FONT_FACES = [
  ["montserrat-latin-800", "800", "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"],
  ["montserrat-latin-ext-800", "800", "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF"],
  ["montserrat-latin-700", "700", "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"],
  ["montserrat-latin-ext-700", "700", "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF"],
  ["manrope-greek", "300 800", "U+0370-0377, U+037A-037F, U+0384-038A, U+038C, U+038E-03A1, U+03A3-03FF", "MuuvStoryGr"],
];
let storyFontsPromise = null;
function loadStoryFonts() {
  if (!storyFontsPromise) {
    storyFontsPromise = Promise.all(STORY_FONT_FACES.map(([file, weight, unicodeRange, family = "MuuvStory"]) => {
      const f = new FontFace(family, `url(/fonts/${file}.woff2) format("woff2")`, { weight, unicodeRange });
      document.fonts.add(f);
      return f.load().catch(() => null);
    })).catch(() => null);
  }
  return storyFontsPromise;
}

// ── Branş fotoğrafı ───────────────────────────────────────
// public/story/<dosya>.jpg; anahtarlar sports.* ile aynı, listede olmayan branş "diger".
// Fotoğraflarda sporcular alt yarıda: üstteki logo ve başlık onların üstüne binmesin.
// Koyu/doygun zeminlerde yazılar beyaz başlar (STORY_DARK_BG).
const STORY_BG_BY_SPORT = {
  "Koşu": "kosu", "Yüzme": "yuzme", "Triatlon": "triatlon", "Bisiklet": "bisiklet",
  "Yürüyüş": "yuruyus", "Trekking": "trekking", "Padel": "padel", "Crossfit": "crossfit",
  "Pilates": "pilates", "Yoga": "yoga", "Voleybol": "voleybol", "Tenis": "tenis",
  "Basketbol": "basketbol", "Futbol": "futbol", "Kano": "kano", "Kürek": "kurek",
  "Canicross": "canicross", "Bikejoring": "bikejoring", "Dog Triatlon": "canicross",
};
const STORY_DARK_BG = new Set(["tenis", "futbol", "kurek"]);
const storyBgFor = (sport) => STORY_BG_BY_SPORT[sport] || "diger";

// Düzenlenebilen parçalar. Logo ve alttaki muuvlink.app etiketi sabit.
const PARTS = ["kicker", "title", "org", "info"];
const HIDEABLE = new Set(["org", "info"]);
// Hiza (2 Aralık 2026, Melih): içerik varsayılan SOLA dayalı, her parça için ayrı seçilir. Logo sabit (ortada).
// Kenar boşluğu güvenli alanın (yan 60) içinde.
const ALIGNS = ["left", "center", "right"];
const ALIGN_ICON = { left: AlignLeft, center: AlignCenter, right: AlignRight };
const ALIGN_LABEL = { left: "story.alignLeft", center: "story.alignCenter", right: "story.alignRight" };
const EDGE = 84;
const anchorX = (al) => (al === "left" ? EDGE : al === "right" ? W - EDGE : W / 2);
// Etkinlik adı takım adını zaten söylüyorsa ("Beykoz run" / "Beykozrun") takım adı satırı tekrar gibi
// duruyordu (2 Aralık 2026, Melih): o zaman satır baştan gizli gelir, göz düğmesiyle açılabilir.
// Karşılaştırma büyük/küçük harf, boşluk ve noktalama farkı saymaz; takım adı etkinlik adının İÇİNDE geçiyorsa
// gizlenir (tersi değil: "Koşu" adlı etkinlik "Koşu Kulübü İzmir" adını yutmasın).
const plainName = (v, lang) => String(v || "").toLocaleLowerCase(lang || "tr").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, "");
const orgRepeatsTitle = (spec) => {
  const a = plainName(spec.title, spec.lang), b = plainName(spec.org, spec.lang);
  return Boolean(a && b && a.includes(b));
};
const defaultHidden = (spec) => new Set(orgRepeatsTitle(spec) ? ["org"] : []);
const PART_LABEL = { kicker: "story.partKicker", title: "story.partTitle", org: "story.partOrg", info: "story.partInfo" };
const autoColors = (dark) => (dark
  ? { kicker: "white", title: "white", org: "white", info: "white" }
  : { kicker: "carbon", title: "deep", org: "deep", info: "carbon" });
const OFFSET_LIMIT = [W * 0.85, H * 0.85];
const PHOTO_ZOOM_MAX = 4;

// ── Hareket eğrileri (Training Agents ile aynı) ───────────
function bezier(p1x, p1y, p2x, p2y) {
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let lo = 0, hi = 1, u = t;
    for (let i = 0; i < 30; i++) {
      u = (lo + hi) / 2;
      const x = 3 * (1 - u) ** 2 * u * p1x + 3 * (1 - u) * u * u * p2x + u ** 3;
      if (x < t) lo = u; else hi = u;
    }
    return 3 * (1 - u) ** 2 * u * p1y + 3 * (1 - u) * u * u * p2y + u ** 3;
  };
}
const easeOut = bezier(0.23, 1, 0.32, 1);
const easeInOut = bezier(0.77, 0, 0.175, 1);
const span = (t, a, b, ease = easeOut) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function clampView(v, img) {
  if (!img || !img.width || !img.height) return { x: 0, y: 0, zoom: 1 };
  const zoom = Math.max(1, Math.min(PHOTO_ZOOM_MAX, v.zoom));
  const s = Math.max(W / img.width, H / img.height) * zoom;
  const mx = Math.max(0, (img.width * s - W) / 2);
  const my = Math.max(0, (img.height * s - H) / 2);
  return { x: Math.max(-mx, Math.min(mx, v.x)), y: Math.max(-my, Math.min(my, v.y)), zoom };
}

// Kartın t anındaki hali. s: { kicker, title, org, lines, lang, flat, photo, tint, view, mark,
// logoPaths, logoColor, colors (hex), hidden (Set), offsets }.
export function drawStory(x, s, t) {
  const spaced = (px) => { try { x.letterSpacing = px; } catch (_) { /* eski tarayıcı */ } };
  x.save();
  x.fillStyle = s.flat || "#e7e5e0"; x.fillRect(0, 0, W, H);
  if (s.photo) {
    // Fotoğraf 6 sn boyunca 1,08'den yerine oturur.
    const settle = 1 + 0.08 * (1 - span(t, 0, VIDEO_SECONDS, easeOut));
    const v = s.view || { x: 0, y: 0, zoom: 1 };
    const sc = Math.max(W / s.photo.width, H / s.photo.height) * v.zoom * settle;
    const w = s.photo.width * sc, h = s.photo.height * sc;
    x.drawImage(s.photo, (W - w) / 2 + v.x, (H - h) / 2 + v.y, w, h);
    // Kendi fotoğrafta yazı okunsun diye düz karartma (degrade değil).
    if (s.tint) { x.fillStyle = "rgba(0,0,0,0.28)"; x.fillRect(0, 0, W, H); }
  }

  // Bir parçayı görünürlük + kayma animasyonu ve kullanıcının kaydırmasıyla çiz.
  const part = (name, a, b, draw) => {
    if (s.hidden.has(name)) return;
    const p = span(t, a, b);
    if (p <= 0) return;
    const [ox, oy] = s.offsets[name] || [0, 0];
    x.save(); x.globalAlpha = p; x.translate(ox, oy + (1 - p) * 48); draw(); x.restore();
  };
  // Önizlemede dokunulan parçayı bulmak için son haldeki kutusu (s.boxes verilmişse; payı 24 px).
  const record = (name, w, top, bottom) => {
    if (!s.boxes || s.hidden.has(name)) return;
    const al = alignOf(name), ax = anchorX(al);
    const x0 = al === "left" ? ax : al === "right" ? ax - w : ax - w / 2;
    const [ox, oy] = s.offsets[name] || [0, 0];
    s.boxes[name] = { x0: x0 + ox - 24, x1: x0 + w + ox + 24, y0: top + oy - 24, y1: bottom + oy + 24 };
  };

  // Dikey logo: üstte M amblemi, altında yazı logosu (sabit).
  const top = 250, MARK = 92, LW = 210, lsc = LW / 353.5, LH = 43.6 * lsc;
  const wordTop = top + MARK + 18;
  const lp = span(t, 0, 0.6);
  if (lp > 0) {
    x.save(); x.globalAlpha = lp;
    if (s.mark) x.drawImage(s.mark, (W - MARK) / 2, top, MARK, MARK * 491 / 500);
    x.translate((W - LW) / 2, wordTop); x.scale(lsc, lsc); x.fillStyle = s.logoColor;
    for (const d of s.logoPaths) x.fill(d);
    x.restore();
  }

  x.textBaseline = "alphabetic";
  const alignOf = (p) => (s.align && s.align[p]) || "left";
  const setAlign = (p) => { x.textAlign = alignOf(p); return anchorX(alignOf(p)); };

  // Üst satır, harf aralıklı (letterSpacing son harfe de boşluk ekler → yarısı kadar kaydır).
  let y = wordTop + LH + 80;
  const kickerY = y;
  x.font = `800 38px ${FONT}`; spaced("10px");
  record("kicker", x.measureText(s.kicker || "").width, kickerY - 30, kickerY + 8);
  spaced("0px");
  part("kicker", 0.25, 0.85, () => {
    x.fillStyle = s.colors.kicker; x.font = `800 38px ${FONT}`; spaced("10px");
    const ax = setAlign("kicker"), al = alignOf("kicker");
    x.fillText(s.kicker, ax + (al === "center" ? 5 : al === "right" ? 10 : 0), kickerY, MAXW);
    spaced("0px");
  });

  // Başlık: önce tek satırda küçülür (en az 88px), sığmazsa en çok 3 satıra bölünür.
  const T = String(s.title || "").trim().toLocaleUpperCase(s.lang);
  const words = T.split(/\s+/);
  const setSize = (sz) => { x.font = `800 ${sz}px ${FONT}`; };
  const wrap = () => {
    const out = []; let cur = "";
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (!cur || x.measureText(next).width <= MAXW) cur = next; else { out.push(cur); cur = w; }
    }
    if (cur) out.push(cur);
    return out;
  };
  spaced("-2px");
  let size = 120, rows = [T];
  for (; size >= 88; size -= 2) { setSize(size); if (x.measureText(T).width <= MAXW) break; }
  if (size < 88) {
    for (size = 84; size > 56; size -= 2) {
      setSize(size); rows = wrap();
      if (rows.length <= 3 && rows.every((r) => x.measureText(r).width <= MAXW)) break;
    }
    setSize(size); rows = wrap().slice(0, 3);
  }
  const titleW = Math.min(MAXW, Math.max(...rows.map((r) => x.measureText(r).width)));
  spaced("0px");
  y += 14 + size * 0.84;
  const titleY = y, titleSize = size;
  record("title", titleW, titleY - size * 0.8, titleY + (rows.length - 1) * size * 1.02 + size * 0.15);
  part("title", 0.5, 1.3, () => {
    spaced("-2px"); setSize(titleSize); x.fillStyle = s.colors.title;
    const ax = setAlign("title");
    rows.forEach((r, i) => x.fillText(r, ax, titleY + i * titleSize * 1.02, MAXW));
    spaced("0px");
  });
  y += (rows.length - 1) * size * 1.02 + size * 0.2 + 40;

  // Kimin etkinliği: takım ya da organizatör adı, yazıldığı haliyle, en çok 2 satır.
  const orgName = String(s.org || "").replace(/\s+/g, " ").trim();
  if (orgName && !s.hidden.has("org")) {
    let os = 50;
    for (; os > 36; os -= 2) { x.font = `700 ${os}px ${FONT}`; if (x.measureText(orgName).width <= MAXW) break; }
    const orows = []; let cur = "";
    for (const w of orgName.split(" ")) { const nx = cur ? `${cur} ${w}` : w; if (!cur || x.measureText(nx).width <= MAXW) cur = nx; else { orows.push(cur); cur = w; } }
    if (cur) orows.push(cur);
    const shown = orows.slice(0, 2);
    if (orows.length > 2) shown[1] = `${shown[1].replace(/\s+\S*$/, "")}…`;
    y -= 6;
    const orgY = y, orgSize = os;
    record("org", Math.min(MAXW, Math.max(...shown.map((r) => x.measureText(r).width))), orgY, orgY + os * 0.9 + (shown.length - 1) * os * 1.15 + os * 0.25);
    part("org", 0.9, 1.5, () => {
      x.fillStyle = s.colors.org; x.font = `700 ${orgSize}px ${FONT}`;
      const ax = setAlign("org");
      shown.forEach((r, i) => x.fillText(r, ax, orgY + orgSize * 0.9 + i * orgSize * 1.15, MAXW));
    });
    y += os * 0.9 + (shown.length - 1) * os * 1.15 + 44;
  }

  // Sarı çizgi + tarih / yer.
  const infoY = y;
  const lines = (s.lines || []).filter(Boolean);
  x.font = `700 38px ${FONT}`;
  record("info", Math.min(MAXW, Math.max(120, ...lines.map((l) => x.measureText(l).width))), infoY, infoY + 84 + Math.max(0, lines.length - 1) * 52 + 12);
  part("info", 1.3, 1.9, () => {
    const bw = 120 * (0.15 + 0.85 * span(t, 1.3, 1.9, easeInOut));
    const ial = alignOf("info"), ax = anchorX(ial);
    const bx = ial === "left" ? ax : ial === "right" ? ax - bw : ax - bw / 2;
    x.fillStyle = STORY_COLORS.yellow; roundRectPath(x, bx, infoY, bw, 10, 5); x.fill();
    x.textAlign = ial;
    x.fillStyle = s.colors.info; x.font = `700 38px ${FONT}`;
    const base = x.globalAlpha;
    lines.forEach((l, i) => {
      x.globalAlpha = base * span(t, 1.7 + i * 0.12, 2.3 + i * 0.12);
      x.fillText(l, ax, infoY + 10 + 74 + i * 52, MAXW);
    });
    x.globalAlpha = base;
  });

  // Adres: yarı saydam beyaz etiket içinde, her zeminde okunsun (sabit).
  const up = span(t, 2.3, 2.9);
  if (up > 0) {
    x.save(); x.globalAlpha = up;
    x.textAlign = "center"; x.font = `700 32px ${FONT}`; spaced("1px");
    const uw = x.measureText("muuvlink.app").width + 56, uy = H - 350 + (1 - up) * 24;
    x.fillStyle = "rgba(255,255,255,0.88)"; roundRectPath(x, (W - uw) / 2, uy, uw, 64, 32); x.fill();
    x.fillStyle = STORY_COLORS.deep; x.fillText("muuvlink.app", W / 2 + 0.5, uy + 43);
    spaced("0px");
    x.restore();
  }
  x.restore();
}

function drawSafeArea(x) {
  const { top, bottom, side } = SAFE;
  x.save();
  x.fillStyle = "rgba(0,0,0,0.28)";
  x.fillRect(0, 0, W, top);
  x.fillRect(0, H - bottom, W, bottom);
  x.setLineDash([24, 16]); x.lineWidth = 4; x.strokeStyle = "rgba(255,255,255,0.9)";
  x.strokeRect(side, top, W - side * 2, H - top - bottom);
  x.restore();
}

function stillBlob(s) {
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  drawStory(canvas.getContext("2d"), s, VIDEO_SECONDS);
  return new Promise((resolve, reject) => {
    try { canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob null"))), "image/png"); }
    catch (e) { reject(e); }
  });
}

// Android uygulamasının web görünümü dosya paylaşamıyor → orada video önerilmez.
const isAndroidApp = () => {
  try { return Boolean(window.Capacitor?.isNativePlatform?.() && window.Capacitor.getPlatform?.() === "android"); }
  catch (_) { return false; }
};
async function canMakeVideo() {
  if (typeof window === "undefined" || typeof window.VideoEncoder === "undefined" || isAndroidApp()) return false;
  try {
    const { canEncodeVideo } = await import("mediabunny");
    return await canEncodeVideo("avc", { width: W, height: H });
  } catch (_) { return false; }
}
async function storyVideo(s, onProgress) {
  const { Output, Mp4OutputFormat, BufferTarget, CanvasSource, QUALITY_HIGH } = await import("mediabunny");
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
  const source = new CanvasSource(canvas, { codec: "avc", bitrate: QUALITY_HIGH });
  output.addVideoTrack(source, { frameRate: VIDEO_FPS });
  await output.start();
  const frames = VIDEO_SECONDS * VIDEO_FPS;
  for (let f = 0; f < frames; f++) {
    drawStory(ctx, s, f / VIDEO_FPS);
    await source.add(f / VIDEO_FPS, 1 / VIDEO_FPS);
    if (onProgress && f % 6 === 0) onProgress(f / frames);
  }
  await output.finalize();
  onProgress?.(1);
  return new Blob([output.target.buffer], { type: "video/mp4" });
}

// lucide'de Image ikonu var: görsel yüklerken HER ZAMAN window.Image.
function decodeImage(src) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
const capture = (e) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* bazı web görünümleri reddeder */ } };

// Hikâye penceresi. Yardımcılar ana dosyadan gelir (döngüsel import olmasın).
// Anında biten kopyalama: hemen ardından paylaşım menüsü açılıyor, eşzamansız yazma ona kalmasın.
function copyNow(text) {
  const ta = document.createElement("textarea");
  ta.value = text; ta.readOnly = true;
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  const back = document.activeElement;
  document.body.appendChild(ta);
  try {
    ta.focus({ preventScroll: true }); ta.select(); ta.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } catch (_) { return false; } finally { ta.remove(); back?.focus?.({ preventScroll: true }); }
}

export default function StoryShareModal({ spec, onClose, t, showToast, logoPaths, loadImage, sharePng, copyLink, mobile }) {
  const previewRef = useRef(null);
  const fileRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [sportImg, setSportImg] = useState(null);
  const [mark, setMark] = useState(null);
  const [own, setOwn] = useState(null);          // { url, img }
  const [bg, setBg] = useState("sport");          // sport | own | deep | smoke
  const [colors, setColors] = useState({});       // parça → renk anahtarı (boş = zemine göre)
  const [hidden, setHidden] = useState(() => defaultHidden(spec));
  const [offsets, setOffsets] = useState({});
  const [align, setAlignState] = useState({});    // parça → left | center | right (boş = sol)
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const [target, setTarget] = useState("photo");
  const [showSafe, setShowSafe] = useState(true);
  const [still, setStill] = useState(null);       // { blob, url }
  const [video, setVideo] = useState(null);       // { blob, url }
  const [progress, setProgress] = useState(null);
  const [videoOk, setVideoOk] = useState(false);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const paths = useMemo(() => logoPaths.map((d) => new Path2D(d)), [logoPaths]);
  const sportFile = storyBgFor(spec.sport);

  useEffect(() => {
    let alive = true;
    Promise.all([
      loadStoryFonts(),
      loadImage(`/story/${sportFile}.jpg`).catch(() => loadImage("/story/diger.jpg")).catch(() => null),
      loadImage("/icons/favicon.png").catch(() => null),
    ]).then(([, img, m]) => { if (!alive) return; setSportImg(img); setMark(m); setReady(true); })
      .catch(() => { if (alive) setFailed(true); });
    canMakeVideo().then((ok) => { if (alive) setVideoOk(ok); });
    return () => { alive = false; };
  }, [sportFile]);
  useEffect(() => () => { if (own?.url) URL.revokeObjectURL(own.url); }, [own]);

  const photo = bg === "sport" ? sportImg : bg === "own" ? own?.img || null : null;
  const dark = bg === "sport" ? STORY_DARK_BG.has(sportFile) : bg !== "smoke";
  const auto = autoColors(dark);
  const colorKey = (p) => colors[p] || auto[p];
  const hasOrg = Boolean(String(spec.org || "").trim());
  const hasInfo = (spec.lines || []).some(Boolean);
  const parts = PARTS.filter((p) => (p === "org" ? hasOrg : p === "info" ? hasInfo : true));

  const scene = useMemo(() => (ready ? {
    kicker: spec.kicker, title: spec.title, org: spec.org, lines: spec.lines, lang: spec.lang,
    flat: bg === "deep" || bg === "smoke" ? FLAT_BG[bg] : null,
    photo, tint: bg === "own", view, mark, logoPaths: paths,
    logoColor: dark ? STORY_COLORS.white : STORY_COLORS.deep,
    colors: Object.fromEntries(PARTS.map((p) => [p, STORY_COLORS[colors[p] || auto[p]]])),
    hidden, offsets, align,
  } : null), [ready, spec, bg, photo, view, mark, paths, dark, colors, hidden, offsets, align]); // eslint-disable-line react-hooks/exhaustive-deps

  // Önizleme: aynı çizim, küçültülmüş; güvenli alan yalnız burada.
  useEffect(() => {
    const c = previewRef.current;
    if (!c || !scene) return;
    const id = requestAnimationFrame(() => {
      const ctx = c.getContext("2d");
      ctx.setTransform(c.width / W, 0, 0, c.width / W, 0, 0);
      const boxes = {};
      drawStory(ctx, { ...scene, boxes }, VIDEO_SECONDS);
      boxesRef.current = boxes;
      if (showSafe) drawSafeArea(ctx);
    });
    return () => cancelAnimationFrame(id);
  }, [scene, showSafe]);

  // Paylaşılacak görsel son değişiklikten biraz sonra (joystick'in her karesinde değil).
  // Video düşer: artık ekrandakiyle aynı değil.
  const sceneRef = useRef(null);
  const boxesRef = useRef({});
  useEffect(() => {
    sceneRef.current = scene;
    setStill(null); setVideo(null);
    if (!scene) return;
    let alive = true, made = null;
    const timer = setTimeout(() => {
      stillBlob(scene)
        .then((blob) => { if (!alive) return; made = URL.createObjectURL(blob); setStill({ blob, url: made }); })
        .catch((e) => { console.error("Story card error:", e); if (alive) setFailed(true); });
    }, 250);
    return () => { alive = false; clearTimeout(timer); if (made) URL.revokeObjectURL(made); };
  }, [scene]);
  useEffect(() => () => { if (video?.url) URL.revokeObjectURL(video.url); }, [video]);

  const nudge = useCallback((p, dx, dy) => {
    setOffsets((o) => {
      const [ox, oy] = o[p] || [0, 0];
      const c = (v, lim) => Math.max(-lim, Math.min(lim, v));
      return { ...o, [p]: [c(ox + dx, OFFSET_LIMIT[0]), c(oy + dy, OFFSET_LIMIT[1])] };
    });
  }, []);
  const nudgers = useMemo(() => Object.fromEntries(PARTS.map((p) => [p, (dx, dy) => { setTarget(p); nudge(p, dx, dy); }])), [nudge]);

  // Önizlemede tek parmak seçili parçayı (ya da fotoğrafı) taşır, iki parmak fotoğrafı büyütür.
  // Seçili öğe: düzenleme kutusu onu gösterir (gizli parça da seçilebilir, yeniden açmak için).
  // Taşınan: seçili öğe görünürse o, gizliyse hiçbiri.
  const visibleParts = parts.filter((p) => !hidden.has(p));
  const sel = target === "photo" ? (photo ? "photo" : visibleParts[0] || parts[0]) : parts.includes(target) ? target : (photo ? "photo" : parts[0]);
  const dragTarget = sel === "photo" || visibleParts.includes(sel) ? sel : null;
  // Önizlemede dokunulan parça seçilir; boş yere dokunmak fotoğrafı seçer.
  const pickAt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) * W) / r.width, py = ((e.clientY - r.top) * H) / r.height;
    const hit = [...PARTS].reverse().find((p) => { const b = boxesRef.current[p]; return b && px >= b.x0 && px <= b.x1 && py >= b.y0 && py <= b.y1; });
    if (hit) setTarget(hit); else if (photo) setTarget("photo");
  };
  const pointers = useRef(new Map());
  const photoRef = useRef(null);
  photoRef.current = photo;
  const photoNudge = useCallback((dx, dy) => setView((v) => clampView({ ...v, x: v.x + dx, y: v.y + dy }, photoRef.current)), []);
  const frame = (dx, dy, zoomBy = 1) => setView((v) => clampView({ x: v.x + dx, y: v.y + dy, zoom: v.zoom * zoomBy }, photo));
  const onMove = (e) => {
    const ps = pointers.current;
    const prev = ps.get(e.pointerId);
    if (!prev) return;
    const scale = W / e.currentTarget.getBoundingClientRect().width;
    const before = [...ps.values()];
    ps.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ps.size === 1) {
      const dx = (e.clientX - prev.x) * scale, dy = (e.clientY - prev.y) * scale;
      if (dragTarget === "photo") frame(dx, dy); else if (dragTarget) nudge(dragTarget, dx, dy);
      return;
    }
    if (!photo) return;
    const after = [...ps.values()];
    const dist = (q) => Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) || 1;
    const mid = (q) => [(q[0].x + q[1].x) / 2, (q[0].y + q[1].y) / 2];
    const [ax, ay] = mid(before), [bx, by] = mid(after);
    frame(((bx - ax) * scale) / 2, ((by - ay) * scale) / 2, dist(after) / dist(before));
  };
  const onUp = (e) => pointers.current.delete(e.pointerId);

  const changed = Object.keys(colors).length > 0 || [...hidden].join() !== [...defaultHidden(spec)].join() || Object.values(align).some((a) => a !== "left")
    || Object.values(offsets).some((v) => v && (v[0] || v[1])) || view.zoom !== 1 || view.x || view.y;
  const reset = () => { setColors({}); setAlignState({}); setHidden(defaultHidden(spec)); setOffsets({}); setView({ x: 0, y: 0, zoom: 1 }); setTarget("photo"); };

  const pickBg = (b) => { setBg(b); setView({ x: 0, y: 0, zoom: 1 }); setTarget("photo"); };
  const pickOwn = async (f) => {
    if (!f) return;
    const url = URL.createObjectURL(f);
    try {
      const img = await decodeImage(url);
      setOwn({ url, img }); pickBg("own");
    } catch (_) { URL.revokeObjectURL(url); showToast(t("story.fail"), "error"); }
  };
  const togglePart = (p) => setHidden((h) => { const n = new Set(h); if (n.has(p)) n.delete(p); else n.add(p); return n; });

  const base = String(spec.filename || "muuvlink.png").replace(/\.png$/i, "");
  // Başka uygulamadan dönünce pano değişmiş olabilir: "kopyalandı" kalmasın, tekrar kopyalanabilsin.
  useEffect(() => {
    const back = () => { if (document.visibilityState === "visible") setCopied(false); };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, []);
  const copy = async () => {
    const ok = copyNow(spec.url) || (await copyLink(spec.url)) === "copied";
    setCopied(ok);
    return ok;
  };
  const shareStill = async () => {
    if (!still) return;
    copy();
    const r = await sharePng(still.blob, `${base}.png`);
    if (!r) showToast(t("story.fail"), "error");
  };
  const makeVideo = async () => {
    if (!sceneRef.current || progress != null) return;
    setProgress(0);
    try {
      const blob = await storyVideo(sceneRef.current, setProgress);
      setVideo({ blob, url: URL.createObjectURL(blob) });
    } catch (e) {
      console.error("Story video error:", e);
      setVideoOk(false);
      showToast(t("story.videoFail"), "error");
    } finally { setProgress(null); }
  };
  const videoFile = video ? new File([video.blob], `${base}.mp4`, { type: "video/mp4" }) : null;
  const canShareVideo = Boolean(mobile && videoFile && navigator.canShare?.({ files: [videoFile] }));
  const sendVideo = async () => {
    if (!video) return;
    copy();
    if (canShareVideo) {
      try { await navigator.share({ files: [videoFile], title: "Muuvlink" }); } catch (_) { /* kapatıldı */ }
      return;
    }
    const a = document.createElement("a");
    a.href = video.url; a.download = `${base}.mp4`;
    document.body.appendChild(a); a.click(); a.remove();
  };

  const sectionTitle = "text-xs font-bold uppercase tracking-wide text-slate-500 mb-2";

  return (
    // Alt menü zIndex 999999 → pencere onun üstünde.
    <div role="dialog" aria-modal="true" aria-label={t("story.title")}
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 overflow-y-auto overscroll-contain" style={{ zIndex: 1000000 }} onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm md:max-w-3xl p-5 my-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-ink-900">{t("story.title")}</h3>
          <button onClick={onClose} aria-label={t("common.close")} className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <div className="md:flex md:gap-6 md:items-start">
          {/* Önizleme */}
          <div className="md:sticky md:top-0 md:flex-shrink-0">
            <div className="mx-auto rounded-xl overflow-hidden bg-smoke relative" style={{ height: "min(46dvh, 520px)", aspectRatio: "9 / 16" }}>
              <canvas ref={previewRef} width={540} height={960}
                className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => { capture(e); if (pointers.current.size === 0) pickAt(e); pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); }}
                onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
              {!ready && (
                <span className="absolute inset-0 flex items-center justify-center text-sm text-slate-500 px-4 text-center">
                  {failed ? t("story.fail") : t("story.rendering")}
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-500 text-center">{t("story.moveHint")}</p>
          </div>

          {/* Ayarlar: zemin, öğe seçimi, seçili öğenin tek düzenleme kutusu */}
          <div className="mt-4 md:mt-0 md:flex-1 md:min-w-0 space-y-4">
            <div>
              <p className={sectionTitle}>{t("story.bg")}</p>
              <div className="grid grid-cols-4 gap-2">
                {[["sport", t("story.bgSport")], ["own", t("story.bgOwn")], ["deep", `${t("story.bgFlat")} 1`], ["smoke", `${t("story.bgFlat")} 2`]].map(([k, label]) => (
                  <button key={k} type="button" title={label} aria-label={label} aria-pressed={bg === k}
                    onClick={() => (k === "own" && !own ? fileRef.current?.click() : pickBg(k))}
                    className={`relative h-14 rounded-xl overflow-hidden border flex items-center justify-center ${bg === k ? "ring-2 ring-offset-2 ring-brand-600 border-transparent" : "border-slate-200"}`}
                    style={{ background: FLAT_BG[k] || STORY_COLORS.white }}>
                    {k === "sport" && <img src={`/story/${sportFile}.jpg`} alt="" className="absolute inset-0 w-full h-full object-cover" />}
                    {k === "own" && (own ? <img src={own.url} alt="" className="absolute inset-0 w-full h-full object-cover" /> : <ImagePlus className="w-5 h-5 text-brand-600" />)}
                  </button>
                ))}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { pickOwn(e.target.files?.[0]); e.target.value = ""; }} />
              {bg === "own" && (
                <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 text-sm font-semibold text-brand-600 underline underline-offset-2">{t("story.ownAgain")}</button>
              )}
            </div>

            <div>
              <div className="flex flex-wrap gap-1.5">
                {[...(photo ? ["photo"] : []), ...parts].map((p) => {
                  const off = p !== "photo" && hidden.has(p);
                  return (
                    <button key={p} type="button" onClick={() => setTarget(p)} aria-pressed={sel === p}
                      className={`flex-shrink-0 inline-flex items-center gap-1 px-3 h-9 rounded-full text-sm font-semibold border transition-colors ${sel === p ? "bg-brand-600 text-white border-brand-600" : "bg-white border-slate-200 " + (off ? "text-slate-400" : "text-ink-900")}`}>
                      {off && <EyeOff className="w-3.5 h-3.5" />}{p === "photo" ? t("story.photo") : t(PART_LABEL[p])}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 rounded-2xl bg-smoke p-3 flex items-center gap-3">
                <div className="flex-1 min-w-0 space-y-3">
                  {sel === "photo" ? (
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-500">{t("story.zoom")}</span>
                      <input type="range" min="1" max={PHOTO_ZOOM_MAX} step="0.01" value={view.zoom}
                        onChange={(e) => setView((v) => clampView({ ...v, zoom: Number(e.target.value) }, photo))}
                        className="mt-1 w-full accent-brand-600" />
                    </label>
                  ) : (() => {
                    const off = hidden.has(sel);
                    const label = t(PART_LABEL[sel]);
                    return (
                      <>
                        <div className="flex items-center gap-1">
                          <span className={`flex items-center rounded-lg bg-white p-0.5 ${off ? "opacity-40 pointer-events-none" : ""}`}>
                            {ALIGNS.map((a) => {
                              const Icon = ALIGN_ICON[a];
                              const on = (align[sel] || "left") === a;
                              return (
                                <button key={a} type="button" aria-label={`${label} · ${t(ALIGN_LABEL[a])}`} aria-pressed={on}
                                  onClick={() => setAlignState((v) => ({ ...v, [sel]: a }))}
                                  className={`w-9 h-9 rounded-md flex items-center justify-center ${on ? "text-white bg-brand-600" : "text-slate-500 hover:bg-slate-100"}`}>
                                  <Icon className="w-4 h-4" />
                                </button>
                              );
                            })}
                          </span>
                          {HIDEABLE.has(sel) && (
                            <button type="button" onClick={() => togglePart(sel)} aria-pressed={!off} aria-label={`${t("story.show")}: ${label}`}
                              title={t("story.show")}
                              className={`ml-auto w-10 h-10 rounded-lg flex items-center justify-center ${off ? "bg-white text-slate-400" : "bg-brand-600 text-white"}`}>
                              {off ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          )}
                        </div>
                        <div className={`flex flex-wrap gap-1.5 ${off ? "opacity-40 pointer-events-none" : ""}`}>
                          {COLOR_KEYS.map((k) => (
                            <button key={k} type="button" aria-label={`${label} · ${k}`} aria-pressed={colorKey(sel) === k}
                              onClick={() => setColors((c) => ({ ...c, [sel]: k }))}
                              className={`w-7 h-7 rounded-full border ${colorKey(sel) === k ? "ring-2 ring-offset-2 ring-offset-smoke ring-brand-600 border-transparent" : "border-slate-300"}`}
                              style={{ background: STORY_COLORS[k] }} />
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
                {dragTarget && (
                  <Joystick size={68} label={`${sel === "photo" ? t("story.photo") : t(PART_LABEL[sel])} · ${t("story.moveHint")}`}
                    onNudge={sel === "photo" ? photoNudge : nudgers[sel]} />
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-ink-900 cursor-pointer">
                <input type="checkbox" checked={showSafe} onChange={(e) => setShowSafe(e.target.checked)} className="w-4 h-4 accent-brand-600" />
                {t("story.safeArea")}
              </label>
              <button type="button" onClick={reset} disabled={!changed}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 disabled:text-slate-300">
                <RotateCcw className="w-4 h-4" /> {t("story.reset")}
              </button>
            </div>

            <ol className="space-y-2 text-sm text-slate-700">
              {[t("story.step1"), t("story.step2")].map((s, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="w-5 h-5 flex-shrink-0 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center">{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            {/* "Kopyalandı" yalnız gerçekten kopyalanınca yazar; görselden sonra dönüp tekrar kopyalanabilir. */}
            <button type="button" onClick={copy} aria-live="polite"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white text-brand-600 border border-brand-600 rounded-xl font-bold">
              {copied ? <><Check className="w-4 h-4" /> {t("toast.linkCopied")}</> : <><Link2 className="w-4 h-4" /> {t("common.copyLink")}</>}
            </button>

            <div className="space-y-2">
              <button data-btn="solid" disabled={!still} onClick={shareStill}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-brand-600 text-white rounded-xl font-bold disabled:opacity-50 transition-colors">
                {mobile ? <Share2 className="w-4 h-4" /> : <Download className="w-4 h-4" />} {mobile ? t("story.share") : t("story.download")}
              </button>
              {videoOk && (video ? (
                <button data-btn="solid" onClick={sendVideo}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-brand-600 text-white rounded-xl font-bold transition-colors">
                  <Video className="w-4 h-4" /> {canShareVideo ? t("story.shareVideo") : t("story.downloadVideo")}
                </button>
              ) : (
                <button type="button" disabled={!scene || progress != null} onClick={makeVideo}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white text-brand-600 border border-brand-600 rounded-xl font-bold disabled:opacity-60">
                  {progress != null
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> {t("story.videoProgress").replace("{n}", Math.round(progress * 100))}</>
                    : <><Video className="w-4 h-4" /> {t("story.makeVideo")}</>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Başparmak çubuğu: basılı tutup eğdikçe seçili parça o yöne kayar, ne kadar eğilirse o kadar
// hızlı (küp: küçük eğim ince ayar). Bırakınca ortaya döner. Ok tuşları adım adım kaydırır.
// Hız Training Agents'taki gibi 280 px/sn (900 "parmaktan kaçıyordu").
function Joystick({ onNudge, label, size = 60 }) {
  const knobSize = Math.round(size * 0.45);
  const R = Math.round((size - knobSize) / 2) - 2;
  const SPEED = 280;
  const [knob, setKnob] = useState([0, 0]);
  const [held, setHeld] = useState(false);
  const lean = useRef([0, 0]);
  const holding = useRef(false);
  const center = useRef([0, 0]);
  const nudgeRef = useRef(onNudge);
  useEffect(() => { nudgeRef.current = onNudge; }, [onNudge]);

  useEffect(() => {
    if (!held) return undefined;
    let last = performance.now();
    let id = requestAnimationFrame(function step(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const [lx, ly] = lean.current;
      if (lx || ly) nudgeRef.current(lx ** 3 * SPEED * dt, ly ** 3 * SPEED * dt);
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [held]);

  const follow = (cx, cy) => {
    let dx = cx - center.current[0], dy = cy - center.current[1];
    const d = Math.hypot(dx, dy);
    if (d > R) { dx = (dx * R) / d; dy = (dy * R) / d; }
    lean.current = [dx / R, dy / R];
    setKnob([dx, dy]);
  };
  const release = () => { lean.current = [0, 0]; holding.current = false; setKnob([0, 0]); setHeld(false); };

  return (
    <div role="group" aria-roledescription="joystick" tabIndex={0} aria-label={label}
      className="relative flex-shrink-0 flex items-center justify-center rounded-full bg-white ring-1 ring-slate-200 touch-none select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
      style={{ width: size, height: size }}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        center.current = [r.left + r.width / 2, r.top + r.height / 2];
        capture(e); holding.current = true; setHeld(true); follow(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => holding.current && follow(e.clientX, e.clientY)}
      onPointerUp={release} onPointerCancel={release}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 80 : 20;
        const k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!k) return;
        e.preventDefault(); onNudge(k[0], k[1]);
      }}>
      {[0, 90, 180, 270].map((deg) => (
        <span key={deg} className="absolute w-1.5 h-1.5 rounded-full bg-brand-600/25" style={{ transform: `rotate(${deg}deg) translateY(-${size / 2 - 7}px)` }} />
      ))}
      <span className="rounded-full bg-brand-600 shadow-md ring-[3px] ring-white"
        style={{ width: knobSize, height: knobSize, transform: `translate(${knob[0]}px, ${knob[1]}px)`, transition: held ? "none" : "transform 200ms cubic-bezier(0.23, 1, 0.32, 1)" }} />
    </div>
  );
}
