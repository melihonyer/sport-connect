// Etkinlik saatindeki hava tahmini (10 Aralık 2026). Veri sunucudan: GET /api/trainings/:id/weather
// (MET Norway, yaklaşık 9 gün ilerisi). Tek renk: ikon Deep Teal, zemin açık teal — branş rengi
// ya da hava durumu renkleri (sarı güneş, mavi yağmur) KULLANILMAZ.
// Lisans (CC BY 4.0) kaynak satırı istiyor: büyük kartta "Veri: MET Norway" yazılı kalır.
import React, { useEffect, useState } from "react";
import {
  Sun, Moon, CloudSun, CloudMoon, Cloud, CloudFog, CloudDrizzle, CloudRain,
  CloudSnow, CloudHail, CloudLightning, Wind, Droplets,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:3000/api" : "/api");

// MET sembol kodu → [ikon, metin anahtarı]. Kod "_day/_night/_polartwilight" sonekiyle gelir.
export function weatherKind(symbol = "") {
  const s = String(symbol);
  const night = s.endsWith("_night");
  if (s.includes("thunder")) return [CloudLightning, "thunder"];
  if (s.includes("sleet")) return [CloudHail, "sleet"];
  if (s.includes("snow")) return [CloudSnow, "snow"];
  if (s.includes("heavyrain")) return [CloudRain, "heavyRain"];
  if (s.includes("lightrain") || s.includes("drizzle")) return [CloudDrizzle, "lightRain"];
  if (s.includes("rain")) return [CloudRain, "rain"];
  if (s.startsWith("fog")) return [CloudFog, "fog"];
  if (s.startsWith("cloudy")) return [Cloud, "cloudy"];
  if (s.startsWith("partlycloudy")) return [night ? CloudMoon : CloudSun, "partly"];
  if (s.startsWith("fair")) return [night ? CloudMoon : CloudSun, "fair"];
  if (s.startsWith("clearsky")) return [night ? Moon : Sun, "clear"];
  return [Cloud, "cloudy"];
}

// Aynı etkinliğin tahmini sayfa açık kaldıkça tekrar sorulmasın (harita kartı açılıp kapanıyor).
const memo = new Map(); // id → { at, data }
export function useTrainingWeather(id, enabled = true) {
  const [data, setData] = useState(() => memo.get(id)?.data || null);
  useEffect(() => {
    if (!id || !enabled) return;
    const hit = memo.get(id);
    if (hit && Date.now() - hit.at < 15 * 60e3) { setData(hit.data); return; }
    let off = false;
    const token = localStorage.getItem("token");
    fetch(`${API_URL}/trainings/${id}/weather`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!d) return; memo.set(id, { at: Date.now(), data: d }); if (!off) setData(d); })
      .catch(() => {});
    return () => { off = true; };
  }, [id, enabled]);
  return data;
}

const fmt = (t, key, n) => t(key).replace("{n}", n);

// Etkinlik sayfası: büyük kart.
export function WeatherCard({ trainingId, t, className = "" }) {
  const w = useTrainingWeather(trainingId);
  if (!w) return null;
  if (!w.available) {
    if (w.reason !== "too_far") return null;
    return (
      <div className={`flex items-center gap-3 p-4 rounded-xl bg-brand-50 text-brand-700 ${className}`}>
        <CloudSun className="w-6 h-6 flex-shrink-0" aria-hidden="true" />
        <p className="text-sm">{t("weather.later")}</p>
      </div>
    );
  }
  const [Icon, key] = weatherKind(w.symbol);
  return (
    <div className={`p-4 sm:p-5 rounded-xl bg-brand-50 ${className}`}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="font-semibold text-gray-600">{t("weather.title")}</span>
        <span className="text-xs text-brand-700">{t("weather.atStart")}</span>
      </div>
      <div className="flex items-center gap-4 sm:gap-5">
        <Icon className="w-14 h-14 sm:w-16 sm:h-16 flex-shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
        <div className="min-w-0">
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-4xl sm:text-5xl font-semibold text-brand-600 leading-none">{w.temp}°</span>
            <span className="text-lg font-semibold text-brand-900">{t(`weather.${key}`)}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-700">
            {w.wind_kmh != null && (
              <span className="inline-flex items-center gap-1.5"><Wind className="w-4 h-4" aria-hidden="true" />{fmt(t, "weather.wind", w.wind_kmh)}</span>
            )}
            {w.precip_mm > 0 && (
              <span className="inline-flex items-center gap-1.5"><Droplets className="w-4 h-4" aria-hidden="true" />{fmt(t, "weather.precip", w.precip_mm)}</span>
            )}
          </div>
        </div>
      </div>
      <p className="mt-3 text-[11px] text-slate-400">{t("weather.source")}</p>
    </div>
  );
}

// Harita kartı (Leaflet popup): satır içi stil, açıldığında sorulur.
export function WeatherPopupRow({ trainingId, t }) {
  const w = useTrainingWeather(trainingId);
  if (!w?.available) return null;
  const [Icon, key] = weatherKind(w.symbol);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "2px 0 12px", padding: "8px 10px", borderRadius: "10px", background: "#e6f7f5", color: "#114956" }}>
      <Icon width={30} height={30} strokeWidth={1.6} aria-hidden="true" style={{ flex: "0 0 auto" }} />
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
          <span style={{ fontSize: "20px", fontWeight: 700, lineHeight: 1 }}>{w.temp}°</span>
          <span style={{ fontSize: "12px", fontWeight: 700 }}>{t ? t(`weather.${key}`) : ""}</span>
        </div>
        <div style={{ fontSize: "11px", opacity: 0.8, marginTop: "2px" }}>
          {[w.wind_kmh != null && t ? fmt(t, "weather.wind", w.wind_kmh) : null,
            w.precip_mm > 0 && t ? fmt(t, "weather.precip", w.precip_mm) : null].filter(Boolean).join(" · ")}
          {" · "}MET Norway
        </div>
      </div>
    </div>
  );
}
