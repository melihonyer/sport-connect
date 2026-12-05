// Rozetler (Aralık 2026). Katalog ve çizim TEK kaynak: backend/badgeArt.mjs (sunucu da PNG'yi oradan üretir).
// Kazanma sunucuda sayılır; bu sayfa yalnız gösterir ve "Rozeti al" anını yaşatır.
import React from "react";
import { Share2, Loader2, ArrowLeft, Check, Lock } from "lucide-react";
import { BADGES, BADGE_BY_CODE, BADGE_CATEGORIES, badgeSvgByCode } from "./backend/badgeArt.mjs";

// Görenin dilinde ad ve açıklama. sportLabel: ana bileşendeki branş çevirisi.
export function badgeText(t, code, sportLabel) {
  const b = BADGE_BY_CODE[code];
  if (!b) return { name: code, description: "" };
  const f = b.family;
  const base = f.sport ? (sportLabel ? sportLabel(f.sport) : f.sport) : t(`badges.f.${f.key}.name`);
  // Her seviyenin kendi adı (5 Aralık 2026, Melih: "1 2 3 demek komik"): badges.f.<aile>.l1–l3, branşta sportL1–L3.
  const name = !b.level ? base : f.sport ? t(`badges.sportL${b.level}`).replace("{sport}", base) : t(`badges.f.${f.key}.l${b.level}`);
  let description;
  if (f.sport) description = (b.need === 1 ? t("badges.sportFirst") : t("badges.sportDesc")).replace("{sport}", base).replace("{n}", b.need);
  else description = t(`badges.f.${f.key}.desc`).replace("{n}", b.need);
  return { name, description };
}

// Rozet çizimi. uid sayfada benzersiz olmalı (SVG kırpma kimlikleri); aynı rozet iki yerde
// görünebildiği için çağıran önek verir.
export function BadgeArt({ code, uid, locked, className = "", style }) {
  const svg = React.useMemo(() => badgeSvgByCode(code, String(uid || code).replace(/[^a-zA-Z0-9-]/g, "")), [code, uid]);
  return (
    <span aria-hidden="true" className={`block ${className}`}
      style={{ ...(locked ? { filter: "grayscale(1)", opacity: 0.45 } : null), ...style }}
      dangerouslySetInnerHTML={{ __html: svg }} />
  );
}

const SORTS = ["progress", "recent", "category"];

export function BadgesView({ t, apiUrl, token, sportLabel, fmtDate, onBack, onShare, sharingCode, onEarnedChange, showToast, onLogin }) {
  const [data, setData] = React.useState(null);      // { earned: [...], metrics: {...} }
  const [cat, setCat] = React.useState("all");
  const [sort, setSort] = React.useState("progress");
  const [busy, setBusy] = React.useState(false);
  const [popped, setPopped] = React.useState(() => new Set());
  const [failed, setFailed] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const r = await fetch(`${apiUrl}/users/me/badges`, { headers: { Authorization: `Bearer ${token}` } });
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json();
      setData(d); setFailed(false);
      onEarnedChange?.(d.earned || []);
    } catch (_) { setFailed(true); }
  }, [apiUrl, token]); // eslint-disable-line react-hooks/exhaustive-deps
  // Misafir: katalog kilitli görünür, üstte giriş çağrısı.
  React.useEffect(() => { if (token) load(); else setData({ earned: [], metrics: {} }); }, [token, load]);

  const earnedMap = React.useMemo(() => new Map((data?.earned || []).map((e) => [e.code, e])), [data]);
  const metrics = data?.metrics || {};
  const pending = (data?.earned || []).filter((e) => !e.collected_at && BADGE_BY_CODE[e.code]);

  const collect = async (codes) => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await fetch(`${apiUrl}/users/me/badges/collect`, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(codes ? { codes } : {}),
      });
      if (!r.ok) throw new Error(String(r.status));
      const { collected = [] } = await r.json();
      const at = new Map(collected.map((c) => [c.code, c.collected_at]));
      const earned = data.earned.map((e) => (at.has(e.code) ? { ...e, collected_at: at.get(e.code) } : e));
      setData((d) => ({ ...d, earned }));
      onEarnedChange?.(earned);
      setPopped((s) => new Set([...s, ...at.keys()]));
    } catch (_) {
      showToast?.(t("common.error"), "error");
    } finally { setBusy(false); }
  };

  const items = React.useMemo(() => BADGES.map((b) => {
    const e = earnedMap.get(b.code);
    const have = Number(metrics[b.family.metric] || 0);
    const pct = e ? 1 : Math.min(1, have / b.need);
    return { b, e, have, pct, state: e ? (e.collected_at ? "earned" : "new") : have > 0 ? "progress" : "locked" };
  }), [earnedMap, metrics]);

  const counts = React.useMemo(() => {
    const c = { all: { got: 0, total: 0 } };
    for (const k of BADGE_CATEGORIES) c[k] = { got: 0, total: 0 };
    for (const it of items) {
      for (const k of ["all", it.b.family.cat]) { c[k].total++; if (it.e) c[k].got++; }
    }
    return c;
  }, [items]);

  const shown = React.useMemo(() => {
    const list = items.filter((it) => cat === "all" || it.b.family.cat === cat);
    const rank = { new: 0, earned: 1, progress: 2, locked: 3 };
    const catIdx = (it) => BADGE_CATEGORIES.indexOf(it.b.family.cat);
    const by = {
      // Yeni → kazanılan (yeni tarih önce) → yolda (en yakın önce) → kilitli
      progress: (a, z) => rank[a.state] - rank[z.state] || (a.state === "progress" ? z.pct - a.pct : 0)
        || (a.e && z.e ? Date.parse(z.e.earned_at) - Date.parse(a.e.earned_at) : 0),
      recent: (a, z) => (!!z.e - !!a.e) || (a.e && z.e ? Date.parse(z.e.earned_at) - Date.parse(a.e.earned_at) : z.pct - a.pct),
      category: (a, z) => catIdx(a) - catIdx(z),
    }[sort];
    return list.map((it, i) => ({ it, i })).sort((a, z) => by(a.it, z.it) || a.i - z.i).map((x) => x.it);
  }, [items, cat, sort]);

  const R = 34, C = 2 * Math.PI * R;
  const allPct = counts.all.total ? counts.all.got / counts.all.total : 0;
  const catLabel = (k) => (k === "all" ? t("badges.catAll") : t(`badges.cat.${k}`));

  return (
    <div className="min-h-screen min-h-svh bg-smoke">
      <style>{`@media (prefers-reduced-motion: no-preference){.mb-pop{animation:mbPop .55s cubic-bezier(.2,1.4,.4,1)}}
@keyframes mbPop{0%{transform:scale(.6) rotate(-8deg)}60%{transform:scale(1.12) rotate(2deg)}100%{transform:none}}`}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 sm:pt-10 pb-16">
        <button type="button" onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] -ml-1 px-1 text-sm font-semibold text-brand-700 hover:text-brand-900">
          <ArrowLeft className="w-4 h-4" /> {t("common.back")}
        </button>
        <h1 className="mt-2 text-3xl sm:text-5xl font-semibold text-brand-900 tracking-tight">{t("badges.pageTitle")}</h1>
        <p className="text-slate-600 mt-2">{t("badges.pageSubtitle")}</p>

        {!token && (
          <div className="mt-5 rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="flex-1 text-sm text-slate-700">{t("badges.loginRequired")}</p>
            <button type="button" onClick={onLogin} data-btn="solid"
              className="min-h-[44px] px-5 rounded-xl bg-brand-600 text-white text-sm font-semibold">{t("nav.login")}</button>
          </div>
        )}

        <div className="mt-6 lg:flex lg:gap-8 lg:items-start">
          {/* Sol sütun: ilerleme, kategoriler, hepsini al */}
          <aside className="lg:w-72 lg:flex-shrink-0 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-2xl bg-brand-600 text-white p-5 flex items-center gap-4">
              <svg width="84" height="84" viewBox="0 0 84 84" className="flex-shrink-0" aria-hidden="true">
                <circle cx="42" cy="42" r={R} fill="none" strokeWidth="8" stroke="rgba(255,255,255,.15)" />
                <circle cx="42" cy="42" r={R} fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-pop-400"
                  strokeDasharray={C} strokeDashoffset={C * (1 - allPct)} transform="rotate(-90 42 42)" />
                <text x="42" y="47" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">{Math.round(allPct * 100)}%</text>
              </svg>
              <div className="min-w-0">
                <div className="text-3xl font-semibold tabular-nums">{counts.all.got}<span className="text-white/60 text-xl">/{counts.all.total}</span></div>
                <div className="text-xs uppercase tracking-wider text-white/70 font-semibold mt-0.5">{t("badges.earned")}</div>
              </div>
            </div>

            {pending.length > 0 && (
              <div className="rounded-2xl bg-white border border-pop-400 p-4 flex items-center gap-3">
                <div className="flex-1 text-sm font-semibold text-brand-900">
                  {t("badges.newCount").replace("{n}", pending.length)}
                </div>
                <button type="button" disabled={busy} onClick={() => collect(null)} data-btn="pop"
                  className="min-h-[44px] px-4 rounded-xl bg-pop-400 text-brand-900 text-sm font-semibold disabled:opacity-60">
                  {t("badges.collectAll")}
                </button>
              </div>
            )}

            <nav aria-label={t("badges.pageTitle")}
              className="flex lg:flex-col gap-2 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0 pb-1 lg:pb-0 [scrollbar-width:none]">
              {["all", ...BADGE_CATEGORIES].map((k) => (
                <button key={k} type="button" onClick={() => setCat(k)} aria-pressed={cat === k}
                  className={`flex-shrink-0 flex items-center justify-between gap-3 min-h-[44px] px-4 rounded-xl text-sm font-semibold border transition-colors ${
                    cat === k ? "bg-brand-600 text-white border-brand-600" : "bg-white text-slate-700 border-slate-200 hover:bg-brand-50"}`}>
                  <span className="whitespace-nowrap">{catLabel(k)}</span>
                  <span className={`tabular-nums text-xs ${cat === k ? "text-white/75" : "text-slate-500"}`}>{counts[k].got}/{counts[k].total}</span>
                </button>
              ))}
            </nav>
          </aside>

          <section className="flex-1 min-w-0 mt-6 lg:mt-0">
            <div className="flex items-center justify-end gap-2 mb-4">
              <label htmlFor="badge-sort" className="text-sm text-slate-600">{t("badges.sortLabel")}</label>
              <select id="badge-sort" value={sort} onChange={(e) => setSort(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800">
                {SORTS.map((s) => <option key={s} value={s}>{t(`badges.sort.${s}`)}</option>)}
              </select>
            </div>

            {!data && !failed && (
              <div className="py-24 flex justify-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin" /></div>
            )}
            {failed && !data && (
              <div className="py-16 text-center text-slate-600">
                {t("common.error")}
                <div><button type="button" onClick={load} className="mt-3 min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white font-semibold">{t("common.retry")}</button></div>
              </div>
            )}

            {data && (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {shown.map(({ b, e, have, pct, state }) => {
                  const { name, description } = badgeText(t, b.code, sportLabel);
                  const isNew = state === "new";
                  const lockedLook = state === "progress" || state === "locked";
                  return (
                    <article key={b.code}
                      className={`rounded-2xl p-4 sm:p-5 flex flex-col items-center text-center border ${
                        isNew ? "bg-brand-600 border-brand-600 text-white" : "bg-white border-slate-200"}`}>
                      <BadgeArt code={b.code} uid={`pg-${b.code}`} locked={lockedLook}
                        className={`w-20 sm:w-24 mb-3 ${popped.has(b.code) ? "mb-pop" : ""}`} />
                      <h3 className={`font-semibold text-sm leading-snug ${isNew ? "text-white" : lockedLook ? "text-slate-600" : "text-slate-900"}`}>{name}</h3>
                      <p className={`text-xs leading-relaxed mt-1 ${isNew ? "text-white/80" : "text-slate-500"}`}>{description}</p>

                      <div className="mt-auto pt-3 w-full">
                        {isNew && (
                          <button type="button" disabled={busy} onClick={() => collect([b.code])} data-hover="own"
                            className="w-full min-h-[44px] rounded-xl bg-pop-400 hover:bg-white text-brand-900 text-sm font-semibold transition-colors disabled:opacity-60">
                            {t("badges.collect")}
                          </button>
                        )}
                        {state === "earned" && (
                          <div className="flex items-center gap-2">
                            <span className="flex-1 inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-brand-700">
                              <Check className="w-3.5 h-3.5" /> {fmtDate ? fmtDate(e.earned_at) : ""}
                            </span>
                            <button type="button" onClick={() => onShare?.({ code: b.code, name, description, earned_at: e.earned_at })}
                              disabled={sharingCode === b.code} aria-label={t("common.share")} title={t("common.share")}
                              className="w-11 h-11 flex-shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center justify-center disabled:opacity-60">
                              {sharingCode === b.code ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                            </button>
                          </div>
                        )}
                        {state === "progress" && (
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums mb-1">
                              <span className="text-logo-teal">{Math.floor(pct * 100)}%</span>
                              <span className="text-slate-500">{Math.min(have, b.need)}/{b.need}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className="h-full rounded-full bg-logo-teal" style={{ width: `${pct * 100}%` }} />
                            </div>
                          </div>
                        )}
                        {state === "locked" && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                            <Lock className="w-3 h-3" /> {t("badges.notEarned")}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
