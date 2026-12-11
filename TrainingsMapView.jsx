// Lazy-loaded map component — react-leaflet ve leaflet sadece bu chunk'ta yüklenir
import React, { useState, useEffect, useRef, useMemo } from "react";
import { MapContainer, Marker, Popup, Polyline, useMap, useMapEvents } from "react-leaflet";
import Supercluster from "supercluster";
import VectorBasemap from "./VectorBasemap.jsx";
import { RouteLine } from "./RouteMap.jsx";
import { WeatherPopupRow } from "./Weather.jsx";
import { localeOf } from "./i18n.js";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Activity } from "lucide-react";

// Leaflet default icon fix (Vite)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL("leaflet/dist/images/marker-icon-2x.png", import.meta.url).href,
  iconUrl:       new URL("leaflet/dist/images/marker-icon.png",    import.meta.url).href,
  shadowUrl:     new URL("leaflet/dist/images/marker-shadow.png",  import.meta.url).href,
});

const SPORT_COLORS = {
  Koşu:"#114956", Bisiklet:"#0e3c47", Yüzme:"#0e3c47", Futbol:"#16a34a",
  Basketbol:"#d97706", Voleybol:"#7c3aed", Tenis:"#b45309", Padel:"#b45309",
  Yoga:"#9333ea", Pilates:"#db2777", Crossfit:"#dc2626", Triatlon:"#0e3c47",
  Kano:"#0369a1", Kürek:"#1d4ed8", Trekking:"#15803d", Diğer:"#114956",
  Canicross:"#4d7c0f", Bikejoring:"#a16207", "Dog Triatlon":"#0f766e",
  Yürüyüş:"#0891b2",
};

const makeTrainingIcon = (color, letter, highlight = false) => {
  const size = highlight ? 40 : 34;
  const shadow = highlight
    ? `0 0 0 4px ${color}33, 0 4px 16px ${color}66`
    : `0 3px 10px ${color}55`;
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2.5px solid white;box-shadow:${shadow};display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);color:white;font-weight:900;font-size:${highlight?15:13}px;font-family:'Montserrat',system-ui,sans-serif;line-height:1;letter-spacing:-0.5px;">${letter}</span>
    </div>`,
    iconSize: [size, size], iconAnchor: [size/2, size], popupAnchor: [0, -(size+4)],
  });
};

// Ücretli etkinlik pini — verilen damla-pin SVG'si (mor→teal gradient).
// Yarışın adı pinin SOLUNA, kalın siyah büyük harf olarak yazılır (harita üzerinde
// okunurluk için beyaz hâle/halo verilir). Konum noktası = pinin alt ucu (iconAnchor).
const PAID_COLOR = "#643e87"; // Ana2 logo moru (palet). Eski #7b2fb0, kaldırılan
                              // pin degradesine uydurulmuştu; palet dışıydı.
// Ücretli etkinlik pini SATIR İÇİ SVG'dir: dış dosya (<img>) degrade
// alamıyordu. Gövde Ana1 → Ana2 (logo yeşili → mor) degradesi. Palet büyük
// yüzeylerde degradeyi yasaklar; bu küçük bir işaret, Ana1/Ana2'nin tam da
// izin verilen kullanımı.
//
// Takım pininden AYRIŞSIN diye iki fark var: biçim (klasik damla + beyaz
// halka; takım pini köşesi sivri yuvarlak kare) ve boyut (belirgin daha
// büyük). Etkinlik adı pinin SOLUNDA kalmaya devam eder.
const PAID_PIN_RATIO = 84 / 64;   // viewBox oranı
const PAID_TIP_X = 0.5;           // pin ucu yatayda tam ortada

// Degrade tanımı SVG içinde id ile anılır; aynı sayfada birden çok pin
// olduğu için id'ler çakışmasın diye sıra numarası veriliyor.
let paidPinSeq = 0;

const paidPinSvg = (w, h) => {
  const gid = `muuvPaidPin${++paidPinSeq}`;
  return `<svg width="${w}" height="${h}" viewBox="0 0 64 84" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#00a499"/>
          <stop offset="100%" stop-color="#643e87"/>
        </linearGradient>
      </defs>
      <path d="M32 1.5C15.7 1.5 2.5 14.7 2.5 31c0 8.6 4.6 17.6 11 25.6 6.4 8 13.9 14.6 17 17.2a2.3 2.3 0 0 0 3 0c3.1-2.6 10.6-9.2 17-17.2 6.4-8 11-17 11-25.6C61.5 14.7 48.3 1.5 32 1.5Z"
            fill="url(#${gid})" stroke="#ffffff" stroke-width="3"/>
      <circle cx="32" cy="31" r="10.5" fill="#ffffff"/>
    </svg>`;
};

const escapeXml = (s) => String(s || "").replace(/[<>&'"]/g, c => (
  { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

const makePaidIcon = (title, highlight = false) => {
  const pw = highlight ? 48 : 41;                 // takım pini 34/40 — fark korunuyor ama abartısız
  const ph = Math.round(pw * PAID_PIN_RATIO);
  const labelW = highlight ? 132 : 120;           // ad etiketi kutusu
  const gap = 6;
  const fs = highlight ? 14 : 12.5;
  // Yunanca adda büyük harfte vurgu düşsün (ΚΟΎΡΣΑ değil ΚΟΥΡΣΑ): harfe göre yerel ayar.
  const upLocale = /[\u0370-\u03FF\u1F00-\u1FFF]/.test(title || "") ? "el" : "tr-TR";
  const label = escapeXml((title || "").toLocaleUpperCase(upLocale));
  const halo = "0 0 3px #fff,0 0 3px #fff,0 1px 2px #fff,0 -1px 2px #fff,1px 0 2px #fff,-1px 0 2px #fff";
  const html = `<div style="display:flex;align-items:center;gap:${gap}px;width:${labelW + gap + pw}px;height:${ph}px;">
    <span style="flex:0 0 ${labelW}px;text-align:right;font-family:'Montserrat',system-ui,sans-serif;font-weight:800;font-size:${fs}px;line-height:1.07;color:#171717;text-transform:uppercase;letter-spacing:-0.3px;text-shadow:${halo};word-break:break-word;">${label}</span>
    <span style="flex:0 0 ${pw}px;">${paidPinSvg(pw, ph)}</span>
  </div>`;
  const anchorX = labelW + gap + Math.round(pw * PAID_TIP_X);
  return L.divIcon({
    className: "",
    html,
    iconSize: [labelW + gap + pw, ph],
    iconAnchor: [anchorX, ph],
    popupAnchor: [0, -ph + 6],
  });
};

// Mount sonrası Leaflet'in iç ölçümünü tazele — lazy-load sırasında 0-genişlikle
// başlayan harita yanlış boyutta kalıp sayfa düzenini bozabiliyor.
const MapSizeFixer = () => {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 150);
    const onResize = () => map.invalidateSize();
    window.addEventListener("resize", onResize);
    return () => { clearTimeout(t); window.removeEventListener("resize", onResize); };
  }, []); // eslint-disable-line
  return null;
};

// Bağımlılık dizinin KİMLİĞİ değil, koordinatların kendisi olmalı.
// Aksi halde işaretçiye tıklayınca (setActive → yeniden çizim) yeni bir
// dizi oluşuyor, efekt tekrar çalışıyor ve harita tüm işaretçilere geri
// sığıyordu: kullanıcı etkinliğe tıklıyor, harita uzaklaşıyordu.
const boundsKey = (trainings) =>
  trainings.map(t => `${t.id}:${t.location_lat},${t.location_lng}`).join("|");

// Harita tembel yüklenirken kutu bir an 0/eksik boyutlu olabiliyor. O anda sığdırmak
// yakınlığı üst sınıra (13) çekiyor, sonra kutu büyüse de harita orada kalıyor ve
// işaretçiler ekran dışında kalıyordu (Ekim 2026: "6 etkinlik" yazıyor, harita boş).
// Bu yüzden kutu boyut değiştirdikçe, kullanıcı haritayı elle oynatana kadar yeniden sığdırılır.
const FitBoundsToTrainings = ({ trainings, disabled = false }) => {
  const map = useMap();
  const key = boundsKey(trainings);
  const userMovedRef = useRef(false);
  useEffect(() => {
    const el = map.getContainer();
    const mark = () => { userMovedRef.current = true; };
    el.addEventListener("pointerdown", mark);
    el.addEventListener("wheel", mark, { passive: true });
    return () => { el.removeEventListener("pointerdown", mark); el.removeEventListener("wheel", mark); };
  }, [map]);
  useEffect(() => {
    if (!trainings.length || disabled) return;
    userMovedRef.current = false;
    const bounds = L.latLngBounds(trainings.map(t => [parseFloat(t.location_lat), parseFloat(t.location_lng)]));
    const fit = () => {
      map.invalidateSize({ pan: false });
      const size = map.getSize();
      if (size.x < 50 || size.y < 50) return;
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13, animate: false });
    };
    fit();
    let last = "";
    const ro = new ResizeObserver(([e]) => {
      const now = `${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`;
      if (now === last) return;
      last = now;
      if (!userMovedRef.current) fit();
    });
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [key, map, disabled]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};

// ── Benim konumum + radar (ana sayfa, 2 Kasım 2026, Melih) ─────────────────
// Konum biliniyorsa nabız atan nokta; seçilen km kadar yarıçaplı daire. Mesafe değişince
// daire eski yarıçaptan yenisine büyür/küçülür, harita daireye sığar; ardından içten dışa
// yayılan bir halka (radar) döner. Hareket azaltma açıksa halka yok, büyüme anlık.
const ME_STYLE_ID = "muuv-me-style";
const ensureMeStyle = () => {
  if (typeof document === "undefined" || document.getElementById(ME_STYLE_ID)) return;
  const st = document.createElement("style");
  st.id = ME_STYLE_ID;
  st.textContent = `.muuv-me{position:relative;width:18px;height:18px}
.muuv-me i{position:absolute;inset:0;border-radius:50%;background:#00a499;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)}
.muuv-me b{position:absolute;inset:-8px;border-radius:50%;background:rgba(0,164,153,.35);animation:muuvMe 2s ease-out infinite}
@keyframes muuvMe{from{transform:scale(.4);opacity:1}to{transform:scale(1.6);opacity:0}}
@media (prefers-reduced-motion: reduce){.muuv-me b{animation:none;opacity:0}}`;
  document.head.appendChild(st);
};
const MeRadar = ({ me, radiusKm }) => {
  const map = useMap();
  const layersRef = useRef(null);
  const radiusRef = useRef(0);
  useEffect(() => {
    ensureMeStyle();
    const icon = L.divIcon({ className: "", html: '<div class="muuv-me"><b></b><i></i></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
    const marker = L.marker([me.lat, me.lng], { icon, interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(map);
    const area = L.circle([me.lat, me.lng], { radius: 1, color: "#00a499", weight: 1.5, opacity: 0.7, fillColor: "#00a499", fillOpacity: 0.08, interactive: false }).addTo(map);
    const pulse = L.circle([me.lat, me.lng], { radius: 1, color: "#00a499", weight: 2, opacity: 0, fill: false, interactive: false }).addTo(map);
    layersRef.current = { marker, area, pulse };
    return () => { marker.remove(); area.remove(); pulse.remove(); layersRef.current = null; };
  }, [map, me.lat, me.lng]);
  useEffect(() => {
    const ly = layersRef.current;
    if (!ly) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const target = radiusKm * 1000;
    const from = radiusRef.current || target * 0.3;
    radiusRef.current = target;
    map.flyToBounds(L.latLng(me.lat, me.lng).toBounds(target * 2), { padding: [16, 16], duration: reduce ? 0 : 0.6 });
    let raf = 0;
    let loop = 0;
    const t0 = performance.now();
    const grow = (now) => {
      const k = reduce ? 1 : Math.min(1, (now - t0) / 650);
      ly.area.setRadius(from + (target - from) * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(grow);
    };
    raf = requestAnimationFrame(grow);
    const sweep = () => {
      const s0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - s0) / 1800);
        ly.pulse.setRadius(Math.max(1, target * k));
        ly.pulse.setStyle({ opacity: 0.6 * (1 - k) });
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    if (!reduce) { const first = setTimeout(sweep, 700); loop = setInterval(sweep, 3200); return () => { clearTimeout(first); clearInterval(loop); cancelAnimationFrame(raf); }; }
    return () => cancelAnimationFrame(raf);
  }, [map, me.lat, me.lng, radiusKm]);
  return null;
};

// ── Kümeleme ───────────────────────────────────────────────────────────────
// Aynı ya da yakın konumdaki etkinlikler üst üste binip görünmez oluyordu.
// Uzakta tek daire + sayı; yaklaştıkça küme bölünür. Aynı NOKTADA duranlar hiçbir
// yakınlaştırmada ayrılmaz — onlar için küme tıklanınca "yelpaze" açılır:
// işaretçiler merkezin çevresine dizilir, her biri merkeze ince bir çizgiyle bağlanır.
const CLUSTER_RADIUS_PX = 64;   // bu piksel yarıçapındakiler birleşir
// Haritanın üst sınırı ile kümeleme sınırı AYNI olmalı: kümeleme daha erken
// biterse, koordinatı birebir aynı olan etkinlikler (ör. aynı parktaki "Bike" ve
// "Run") son yakınlaştırmalarda yine üst üste biner ve biri görünmez olur.
const MAP_MAX_ZOOM = 18;
const CLUSTER_MAX_ZOOM = MAP_MAX_ZOOM;
const SPIDER_RADIUS_PX = 52;    // yelpazede işaretçilerin merkeze uzaklığı
// Aynı noktadakiler hiçbir yakınlaştırmada ayrılamaz. Bu yakınlaştırmadan sonra
// tıklamayı beklemeden kendiliğinden açılırlar.
const AUTO_SPIDER_ZOOM = 15;

// Etkinlik numarasından türeyen sabit "rastgelelik": yelpaze simetrik bir çiçek
// gibi durmasın, ama her yeniden çizimde işaretçiler yer değiştirmesin.
const jitter = (seed, k) => { const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

// Tam konum: yelpaze açıldığında merkeze konan küçük nokta.
const exactSpotIcon = () => L.divIcon({
  className: "",
  html: `<div style="width:12px;height:12px;border-radius:50%;background:#114956;border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);"></div>`,
  iconSize: [12, 12], iconAnchor: [6, 6],
});

// Daire büyüklüğü sayıyla birlikte gözle görülür şekilde artar (3 / 10 / 50 farkı).
const clusterSize = (n) => (n < 5 ? 38 : n < 10 ? 46 : n < 25 ? 56 : n < 50 ? 66 : n < 100 ? 76 : 88);

const makeClusterIcon = (count) => {
  const size = clusterSize(count);
  const fs = count < 10 ? 15 : count < 100 ? 16 : 15;
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:#114956;border:3px solid #ffffff;box-shadow:0 4px 14px rgba(17,73,86,.45);display:flex;align-items:center;justify-content:center;">
      <span style="color:#fff;font-weight:900;font-size:${fs}px;font-family:'Montserrat',system-ui,sans-serif;letter-spacing:-0.4px;">${count}</span>
    </div>`,
    iconSize: [size, size], iconAnchor: [size / 2, size / 2],
  });
};

const extractDominantColor = async (url) => {
  try {
    const res = await fetch(`/api/color-extract?url=${encodeURIComponent(url)}`);
    if (!res.ok) return null;
    const { color } = await res.json();
    return color || null;
  } catch { return null; }
};

// Seviye DB'de Türkçe duruyor; popup'ta arayüz dilinde yazılsın.
const LEVEL_KEYS = { "Kolay": "trainings.levelEasy", "Orta": "trainings.levelMid", "Zor": "trainings.levelHard", "Her Seviye": "trainings.levelAll" };
const fmtDateShort = (d) => {
  if (!d) return "";
  // Seçili arayüz dilinde (eskiden her dilde Türkçe yazıyordu).
  const l = (typeof localStorage !== "undefined" && localStorage.getItem("muuvlang")) || "tr";
  return new Date(d).toLocaleDateString(localeOf(l), { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
};

const ClusteredMarkers = ({ points, renderMarker }) => {
  const map = useMap();
  const [view, setView] = useState(() => ({ zoom: map.getZoom(), bounds: map.getBounds() }));
  const [manualSpider, setManualSpider] = useState(null); // elle açılan kümenin kimliği

  // İlk sığdırma bu bileşen dinlemeye başlamadan bitmiş olabilir; görünümü bir kez
  // haritadan oku, boyut değişince de tazele.
  useEffect(() => {
    const sync = () => setView({ zoom: map.getZoom(), bounds: map.getBounds() });
    sync();
    map.on("resize", sync);
    return () => { map.off("resize", sync); };
  }, [map]);

  useMapEvents({
    moveend: () => setView({ zoom: map.getZoom(), bounds: map.getBounds() }),
    zoomend: () => { setView({ zoom: map.getZoom(), bounds: map.getBounds() }); setManualSpider(null); },
    click: () => setManualSpider(null),
  });

  const index = useMemo(() => {
    const sc = new Supercluster({ radius: CLUSTER_RADIUS_PX, maxZoom: CLUSTER_MAX_ZOOM, minPoints: 2 });
    sc.load(points.map((tr) => ({
      type: "Feature",
      properties: { trId: tr.id },
      geometry: { type: "Point", coordinates: [parseFloat(tr.location_lng), parseFloat(tr.location_lat)] },
    })));
    return sc;
  }, [points]);

  const byId = useMemo(() => new Map(points.map((tr) => [tr.id, tr])), [points]);

  const clusters = useMemo(() => {
    const b = view.bounds;
    if (!b) return [];
    const bbox = [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()];
    return index.getClusters(bbox, Math.round(view.zoom));
  }, [index, view]);

  // Yelpazedeki işaretçilerin ekrandaki konumu → coğrafi konum. Açı ve uzaklık
  // etkinlik numarasından türeyen sabit bir düzensizlik taşır (gerçek yelpaze hissi).
  const fanOut = (items, lat, lng) => {
    const center = map.latLngToLayerPoint([lat, lng]);
    const n = items.length;
    const taban = SPIDER_RADIUS_PX + Math.max(0, n - 6) * 6;
    return items.map((tr, i) => {
      const dilim = (2 * Math.PI) / n;
      const aci = dilim * i - Math.PI / 2 + (jitter(tr.id, 1) - 0.5) * dilim * 0.7;
      const r = taban * (0.82 + jitter(tr.id, 2) * 0.5);
      const p = L.point(center.x + r * Math.cos(aci), center.y + r * Math.sin(aci));
      const ll = map.layerPointToLatLng(p);
      return { tr, lat: ll.lat, lng: ll.lng };
    });
  };

  // Hangi kümeler yelpaze olarak çizilecek: elle açılanlar + hiç ayrılamayanlar.
  const fans = useMemo(() => {
    const out = [];
    for (const c of clusters) {
      if (!c.properties.cluster) continue;
      const id = c.properties.cluster_id;
      const count = c.properties.point_count;
      const [lng, lat] = c.geometry.coordinates;
      const ayrilamaz = index.getClusterExpansionZoom(id) > MAP_MAX_ZOOM;
      const otomatik = ayrilamaz && Math.round(view.zoom) >= AUTO_SPIDER_ZOOM;
      if (!otomatik && manualSpider !== String(id)) continue;
      const items = index.getLeaves(id, count).map((f) => byId.get(f.properties.trId)).filter(Boolean);
      out.push({ id, lat, lng, items, positions: fanOut(items, lat, lng) });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clusters, manualSpider, view, index, byId]);

  const fanIds = useMemo(() => new Set(fans.map((f) => String(f.id))), [fans]);

  const onClusterClick = (clusterId, lat, lng) => {
    const hedef = index.getClusterExpansionZoom(clusterId);
    if (hedef <= MAP_MAX_ZOOM) { setManualSpider(null); map.flyTo([lat, lng], hedef, { duration: 0.45 }); return; }
    setManualSpider(String(clusterId));   // ayrılamayan küme: yelpazeyi aç
  };

  return (
    <>
      {clusters.map((c) => {
        const [lng, lat] = c.geometry.coordinates;
        if (c.properties.cluster) {
          const id = c.properties.cluster_id;
          if (fanIds.has(String(id))) return null;   // yelpaze açıksa daire çizilmez
          const count = c.properties.point_count;
          return (
            <Marker
              key={`c-${id}-${count}`}
              position={[lat, lng]}
              icon={makeClusterIcon(count)}
              eventHandlers={{ click: () => onClusterClick(id, lat, lng) }}
            />
          );
        }
        const tr = byId.get(c.properties.trId);
        return tr ? renderMarker(tr, [lat, lng]) : null;
      })}

      {fans.map((f) => (
        <React.Fragment key={`fan-${f.id}`}>
          {f.positions.map(({ tr, lat, lng }) => (
            <Polyline
              key={`l-${tr.id}`}
              positions={[[f.lat, f.lng], [lat, lng]]}
              pathOptions={{ color: "#114956", weight: 1.4, opacity: 0.5 }}
            />
          ))}
          {/* Tam konum — işaretçiler açıldığı için nokta görünür kalsın */}
          <Marker position={[f.lat, f.lng]} icon={exactSpotIcon()} interactive={false} />
          {f.positions.map(({ tr, lat, lng }) => renderMarker(tr, [lat, lng]))}
        </React.Fragment>
      ))}
    </>
  );
};

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:3000/api" : "/api");

// me + radiusKm verilirse (ana sayfa): kullanıcının konumu ve yarıçap dairesi; harita etkinliklere
// değil daireye sığar. Verilmezse eskisi gibi.
const TrainingsMapView = ({ trainings, onSelectTraining, t, containerStyle, me = null, radiusKm = null }) => {
  const [active, setActive] = useState(null);
  // Etkinlik rotaları (GPX) haritada HEP görünür (Melih, 11 Aralık 2026: yalnız tıklayınca
  // çıkıyor, açılan kartın arkasında kalıyordu). Liste yalnız has_route bayrağını taşır;
  // noktalar ayrı uçtan gelir (detay ucu görüntülenme sayardı). En çok 40 rota istenir.
  const [routes, setRoutes] = useState({});
  const routeIds = trainings
    .filter((tr) => tr.has_route && tr.location_lat && tr.location_lng)
    .map((tr) => tr.id)
    .slice(0, 40);
  const routeKey = routeIds.join(",");
  useEffect(() => {
    const missing = routeIds.filter((id) => routes[id] === undefined);
    if (!missing.length) return;
    const token = localStorage.getItem("token");
    missing.forEach((id) => {
      setRoutes((prev) => (prev[id] === undefined ? { ...prev, [id]: null } : prev));
      fetch(`${API_URL}/trainings/${id}/route`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d?.points?.length) setRoutes((prev) => ({ ...prev, [id]: d.points })); })
        .catch(() => {});
    });
  }, [routeKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [teamColors, setTeamColors] = useState({});
  const processingRef = useRef(new Set());
  const mapped = useMemo(
    () => trainings.filter(tr => tr.location_lat && tr.location_lng),
    [boundsKey(trainings)] // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    mapped.forEach(tr => {
      const { team_id, team_avatar } = tr;
      if (teamColors[team_id] !== undefined || processingRef.current.has(team_id)) return;
      const isUrl = typeof team_avatar === "string" && team_avatar.startsWith("http");
      if (!isUrl) { setTeamColors(prev => ({ ...prev, [team_id]: null })); return; }
      processingRef.current.add(team_id);
      extractDominantColor(team_avatar).then(hex => {
        processingRef.current.delete(team_id);
        setTeamColors(prev => ({ ...prev, [team_id]: hex ?? null }));
      });
    });
  }, [mapped.map(tr => tr.team_id).join(",")]); // eslint-disable-line

  return (
    <div className="relative isolate rounded-2xl overflow-hidden border border-slate-200 shadow-sm" style={{ height: "600px", ...containerStyle }}>
      {trainings.length > mapped.length && (
        <div className="absolute top-3 left-3 z-[1000] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/90 backdrop-blur border border-slate-200 shadow-sm text-slate-600">
          <MapPin className="w-3.5 h-3.5 text-slate-400"/>
          {mapped.length}/{trainings.length} {t ? t("map.trainingsOnMap") : "trainings on map"}
        </div>
      )}
      <div className="absolute top-3 right-3 z-[1000] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/90 backdrop-blur border border-slate-200 shadow-sm" style={{ color:"#0e3c47" }}>
        <Activity className="w-3.5 h-3.5"/>
        {mapped.length} {t ? t("map.trainingsCount") : "trainings"}
      </div>

      {mapped.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center bg-slate-50 gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background:"rgba(17,73,86,0.1)" }}>
            <MapPin className="w-8 h-8 text-brand-400"/>
          </div>
          <p className="text-slate-500 font-medium text-sm">{t ? t("map.noLocationData") : "No location data"}</p>
          <p className="text-slate-400 text-xs">{t ? t("map.noLocationHint") : "Add a location when creating a training"}</p>
        </div>
      ) : (
        <MapContainer center={[39.0, 35.0]} zoom={6} maxZoom={MAP_MAX_ZOOM} style={{ height:"100%", width:"100%" }} zoomControl={true} className="muuv-map">
          <VectorBasemap/>
          <MapSizeFixer/>
          <FitBoundsToTrainings trainings={mapped} disabled={!!(me && radiusKm)}/>
          {me && radiusKm && <MeRadar me={me} radiusKm={radiusKm}/>}
          {/* Seçili etkinliğin rotası en üstte çizilir (rotalar üst üste binerse o görünsün). */}
          {routeIds.filter((id) => routes[id] && id !== active).map((id) => <RouteLine key={`route-${id}`} points={routes[id]}/>)}
          {active && routes[active] && <RouteLine key={`route-${active}`} points={routes[active]}/>}
          <ClusteredMarkers points={mapped} renderMarker={(tr, position) => {
            // Organizatör etkinliği (ücretli ya da ücretsiz): adı yazan özel pin.
            // Ücret bilgisi pini değiştirmez, yalnız popup'taki rozeti belirler.
            const isOrg = !!tr.is_organizer_event || !!tr.is_paid;
            // Harf yalnız TAKIM adından gelir. Takımsız etkinlikte pin boş kalır —
            // uydurma bir harf (eskiden sabit "T") neyi gösterdiği belli olmayan
            // bir işaret oluyordu.
            const teamLetter = tr.team_name ? tr.team_name.charAt(0).toLocaleUpperCase("tr-TR") : "";
            const teamColor  = isOrg ? PAID_COLOR : (teamColors[tr.team_id] || SPORT_COLORS[tr.sport || tr.team_sport] || "#114956");
            const icon = isOrg
              ? makePaidIcon(tr.title, active === tr.id)
              : makeTrainingIcon(teamColor, teamLetter, active === tr.id);
            return (
              <Marker
                key={`${tr.id}-${teamColor}`}
                position={position}
                icon={icon}
                eventHandlers={{ click: () => setActive(tr.id), popupclose: () => setActive(null) }}
              >
                <Popup className="training-map-popup" minWidth={220} maxWidth={280}>
                  <div style={{ fontFamily:"system-ui,sans-serif", padding:"4px 0" }}>
                    <div style={{ display:"flex", gap:"8px", alignItems:"flex-start" }}>
                      <div style={{ flex:"1 1 auto", minWidth:0 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:"6px", marginBottom:"8px", flexWrap:"wrap" }}>
                          {isOrg && <span style={{ display:"inline-block", padding:"2px 8px", background: tr.is_paid ? "#114956" : "#e6f7f5", color: tr.is_paid ? "#fff" : "#114956", borderRadius:"6px", fontSize:"11px", fontWeight:800 }}>{t ? t(tr.is_paid ? "trainings.paidBadge" : "trainings.freeBadge") : (tr.is_paid ? "Ücretli" : "Ücretsiz")}</span>}
                          <span style={{ display:"inline-block", padding:"2px 8px", background:`${teamColor}18`, color:teamColor, borderRadius:"6px", fontSize:"11px", fontWeight:700 }}>{(tr.sport || tr.team_sport) ? (t ? t(`sports.${tr.sport || tr.team_sport}`) : (tr.sport || tr.team_sport)) : (t ? t("map.sportFallback") : "Spor")}</span>
                          {!isOrg && tr.difficulty && <span style={{ fontSize:"11px", color:"#94a3b8" }}>{(t && LEVEL_KEYS[tr.difficulty]) ? t(LEVEL_KEYS[tr.difficulty]) : tr.difficulty}</span>}
                        </div>
                        <div style={{ fontWeight:700, fontSize:"14px", color:"#0f172a", marginBottom:"4px", lineHeight:1.3 }}>{tr.title}</div>
                        <div style={{ fontSize:"12px", color:"#64748b", marginBottom:"8px" }}>{isOrg ? (tr.organizer || "") : tr.team_name}</div>
                      </div>
                      {isOrg && tr.image_url && (
                        <img src={tr.image_url} alt="" style={{ flex:"0 0 auto", width:"52px", height:"52px", borderRadius:"8px", objectFit:"cover", border:"1px solid #e2e8f0" }}/>
                      )}
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", gap:"4px", marginBottom:"12px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"12px", color:"#475569" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        {fmtDateShort(tr.training_date)}{tr.training_time ? ` · ${tr.training_time.slice(0,5)}` : ""}
                      </div>
                      {tr.location_name && (
                        <div style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"12px", color:"#475569" }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                          <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:"190px" }}>{tr.location_name}</span>
                        </div>
                      )}
                      {/* Organizatör etkinliğinde katılım dış siteden — kontenjan satırı "0 / 0" oluyordu. */}
                      {!isOrg && (
                      <div style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"12px", color:"#475569" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                        {tr.attendee_count || 0} / {tr.capacity} {t ? t("map.participants") : "katılımcı"}
                      </div>
                      )}
                    </div>
                    {/* Hava tahmini yalnız kart açıkken sorulur (her işaretçi için değil). */}
                    {active === tr.id && <WeatherPopupRow trainingId={tr.id} t={t} />}
                    <button onClick={() => onSelectTraining(tr.id)} style={{ width:"100%", padding:"8px 0", borderRadius:"8px", border:"none", cursor:"pointer", background: teamColor, color:"white", fontSize:"12px", fontWeight:700 }}>
                      {t ? t("map.detailBtn") : "Detayı Gör →"}
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          }} />
        </MapContainer>
      )}
    </div>
  );
};

export default TrainingsMapView;
