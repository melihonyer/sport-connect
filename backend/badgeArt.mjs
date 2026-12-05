// Rozetler — TEK KAYNAK (5 Aralık 2026, Melih onayladı). Hem site (vite bu dosyayı import eder) hem
// backend (dinamik import) buradan okur: katalog (aile, seviye eşikleri, ölçü), ikonlar ve çizim.
// Yeni rozet: BADGE_FAMILIES'e satır + i18n.js `badges.f.<key>` (7 dil) + backend `badgeMetrics`'te
// ölçü yoksa ölçü. Kod biçimi: seviyeli `<aile>-<1|2|3>`, tek seferlik `<aile>`. Kodlar DEĞİŞTİRİLMEZ
// (kazanılmış rozetler user_badge_awards'ta bu kodla duruyor).

const SPORT_SLUGS = [
  ["kosu", "Koşu"], ["bisiklet", "Bisiklet"], ["yuzme", "Yüzme"], ["triatlon", "Triatlon"], ["yuruyus", "Yürüyüş"],
  ["trekking", "Trekking"], ["tenis", "Tenis"], ["padel", "Padel"], ["basketbol", "Basketbol"], ["voleybol", "Voleybol"],
  ["futbol", "Futbol"], ["kano", "Kano"], ["kurek", "Kürek"], ["crossfit", "Crossfit"], ["pilates", "Pilates"],
  ["yoga", "Yoga"], ["canicross", "Canicross"], ["bikejoring", "Bikejoring"], ["dog-triatlon", "Dog Triatlon"],
];

export const BADGE_CATEGORIES = ["general", "sport", "team", "special"];

// metric: backend badgeMetrics'in döndürdüğü sayı. levels: seviye eşikleri; yoksa tek seferlik (eşik 1).
export const BADGE_FAMILIES = [
  { key: "ilk-adim",       cat: "general", glyph: "footprints",     metric: "completed" },
  { key: "duzenli",        cat: "general", glyph: "calendar-check", metric: "completed", levels: [5, 25, 100] },
  { key: "seri",           cat: "general", glyph: "flame",          metric: "streak",    levels: [2, 4, 8] },
  { key: "erkenci",        cat: "general", glyph: "sunrise",        metric: "early",     levels: [1, 5, 20] },
  { key: "gezgin",         cat: "general", glyph: "map-pinned",     metric: "places",    levels: [2, 5, 10] },
  { key: "cok-yonlu",      cat: "general", glyph: "shapes",         metric: "sports",    levels: [2, 4, 6] },
  ...SPORT_SLUGS.map(([slug, sport]) => (
    { key: `sp-${slug}`, cat: "sport", sport, glyph: `sport:${sport}`, metric: `sport:${sport}`, levels: [1, 10, 30] })),
  { key: "takim-oyuncusu", cat: "team",    glyph: "users",          metric: "teams",     levels: [1, 3, 5] },
  { key: "kurucu",         cat: "team",    glyph: "flag",           metric: "founder" },
  { key: "organizator",    cat: "team",    glyph: "megaphone",      metric: "created",   levels: [1, 10, 50] },
  { key: "ev-sahibi",      cat: "team",    glyph: "door-open",      metric: "hosted",    levels: [10, 50, 250] },
  { key: "sohbetci",       cat: "team",    glyph: "message-circle", metric: "messages",  levels: [1, 10, 50] },
  { key: "davetci",        cat: "team",    glyph: "user-plus",      metric: "invited",   levels: [1, 5, 20] },
  { key: "rotaci",         cat: "special", glyph: "route",          metric: "route" },
  { key: "programci",      cat: "special", glyph: "calendar-sync",  metric: "series" },
  { key: "kendini-tanit",  cat: "special", glyph: "id-card",        metric: "profile" },
  { key: "tempo",          cat: "special", glyph: "gauge",          metric: "group" },
  { key: "kalabalik",      cat: "special", glyph: "users-round",    metric: "crowd" },
  { key: "oncu",           cat: "special", glyph: "rocket",         metric: "pioneer" },
];

// Tek tek rozetler: { code, family, level (1-3 | 0 = tek seferlik), need, tier }
export const BADGES = BADGE_FAMILIES.flatMap((f) => f.levels
  ? f.levels.map((need, i) => ({ code: `${f.key}-${i + 1}`, family: f, level: i + 1, need, tier: i + 1 }))
  : [{ code: f.key, family: f, level: 0, need: 1, tier: "special" }]);
export const BADGE_BY_CODE = Object.fromEntries(BADGES.map((b) => [b.code, b]));

// İkonlar. Çizgi olanlar lucide (ISC), branşlar sportStyle.jsx'teki Material Symbols Rounded yolları
// (Apache 2.0) — branş ikonu orada değişirse buraya da kopyalanır.
export const BADGE_GLYPHS = {
  "users": {"type":"line","svg":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>"},
  "flag": {"type":"line","svg":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>"},
  "megaphone": {"type":"line","svg":"<path d=\"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\"/><path d=\"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14\"/><path d=\"M8 6v8\"/>"},
  "message-circle": {"type":"line","svg":"<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/>"},
  "user-plus": {"type":"line","svg":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><line x1=\"19\" x2=\"19\" y1=\"8\" y2=\"14\"/><line x1=\"22\" x2=\"16\" y1=\"11\" y2=\"11\"/>"},
  "door-open": {"type":"line","svg":"<path d=\"M11 20H2\"/><path d=\"M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z\"/><path d=\"M11 4H8a2 2 0 0 0-2 2v14\"/><path d=\"M14 12h.01\"/><path d=\"M22 20h-3\"/>"},
  "footprints": {"type":"line","svg":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>"},
  "calendar-check": {"type":"line","svg":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"m9 16 2 2 4-4\"/>"},
  "flame": {"type":"line","svg":"<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\"/>"},
  "sunrise": {"type":"line","svg":"<path d=\"M12 2v8\"/><path d=\"m4.93 10.93 1.41 1.41\"/><path d=\"M2 18h2\"/><path d=\"M20 18h2\"/><path d=\"m19.07 10.93-1.41 1.41\"/><path d=\"M22 22H2\"/><path d=\"m8 6 4-4 4 4\"/><path d=\"M16 18a4 4 0 0 0-8 0\"/>"},
  "map-pinned": {"type":"line","svg":"<path d=\"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/><path d=\"M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712\"/>"},
  "shapes": {"type":"line","svg":"<path d=\"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"3.5\"/>"},
  "route": {"type":"line","svg":"<circle cx=\"6\" cy=\"19\" r=\"3\"/><path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\"/><circle cx=\"18\" cy=\"5\" r=\"3\"/>"},
  "calendar-sync": {"type":"line","svg":"<path d=\"M11 10v4h4\"/><path d=\"m11 14 1.535-1.605a5 5 0 0 1 8 1.5\"/><path d=\"M16 2v4\"/><path d=\"m21 18-1.535 1.605a5 5 0 0 1-8-1.5\"/><path d=\"M21 22v-4h-4\"/><path d=\"M21 8.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4.3\"/><path d=\"M3 10h4\"/><path d=\"M8 2v4\"/>"},
  "id-card": {"type":"line","svg":"<path d=\"M16 10h2\"/><path d=\"M16 14h2\"/><path d=\"M6.17 15a3 3 0 0 1 5.66 0\"/><circle cx=\"9\" cy=\"11\" r=\"2\"/><rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"2\"/>"},
  "gauge": {"type":"line","svg":"<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>"},
  "users-round": {"type":"line","svg":"<path d=\"M18 21a8 8 0 0 0-16 0\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\"/>"},
  "rocket": {"type":"line","svg":"<path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\"/><path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09\"/><path d=\"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z\"/><path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05\"/>"},
  "sport:Triatlon": {"type":"fill","color":"#4338CA","d":"m480-161-73 54q-9 7-17.5.5T384-124l28-90-73-54q-9-7-5.25-17T348-295h90l25-97-140-82q-20.37-11.7-31.68-30.85Q280-524 280-547v-273q0-24.75 17.63-42.38Q315.25-880 340-880h280q24.75 0 42.38 17.62Q680-844.75 680-820v273q0 23-11.32 42.15Q657.37-485.7 637-474l-141 82 26 97h89q10.5 0 14.25 10T620-268l-73 54 28 90q3 11-5.5 17t-17.5-1l-72-53ZM340-820v273q0 7 4.5 13t13.5 11l96 53v-350H340Zm280 0H514v350l88-53q9-5 13.5-11t4.5-13v-273ZM484-637Zm-30-8Zm60 0Z"},
  "sport:Koşu": {"type":"fill","color":"#E11D48","d":"M482-425 237-181q-8.8 9-20.9 9-12.1 0-21.1-9.05-9-9.06-9-21.5 0-12.45 9-21.45l387-386H440v50q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-80q0-12.75 8.63-21.38Q397.25-670 410-670h198q12.09 0 23.04 5Q642-660 650-652l123 121q23 23 52.5 37t61.5 20q12.95 2.25 22.48 11.62Q919-453 917-440q-2 14-12.5 21t-24.5 5q-41-6-77.5-22.5T736-484l-46-46-114 114 58 58q11 11 9 25t-15 22L444-204q-11 6-23.12 2.89-12.12-3.11-18-14Q397-226 400-238t14-18l150-87-82-82Zm-332-15q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h140q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H150ZM70-570q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32Q57.25-630 70-630h140q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H70Zm720-80q-28.52 0-49.26-20.59T720-720.09q0-28.91 20.74-49.41Q761.48-790 790-790t49.26 20.59Q860-748.82 860-719.91t-20.74 49.41Q818.52-650 790-650Zm-640-50q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h140q12.75 0 21.38 8.68 8.62 8.67 8.62 21.5 0 12.82-8.62 21.32-8.63 8.5-21.38 8.5H150Z"},
  "sport:Bisiklet": {"type":"fill","color":"#A16207","d":"M194.95-80Q114-80 57-137.05q-57-57.06-57-138Q0-356 57.05-413q57.06-57 138-57Q276-470 333-412.95q57 57.06 57 138Q390-194 332.95-137q-57.06 57-138 57Zm.05-60q57 0 96-39t39-96q0-57-39-96t-96-39q-57 0-96 39t-39 96q0 57 39 96t96 39Zm338-520L422-548l72 78q8 8.46 12 19.23t4 21.77v193q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63-8.5-8.62-8.5-21.37v-170L315-525q-11-9-16-21.84-5-12.83-5-27 0-14.16 5.5-26.16t15.5-22l119-119q11-11 24.59-16t28.5-5q14.91 0 28.41 5t24.5 16l78 78q26 26 58.5 43t68.5 22q12 2 19.5 12t5.5 22q-2 12-12 19.5t-22 5.5q-46-6-88-27t-75-54l-40-40Zm86.08-94q-30.08 0-51.58-21.42t-21.5-51.5q0-30.08 21.42-51.58t51.5-21.5q30.08 0 51.58 21.42t21.5 51.5q0 30.08-21.42 51.58t-51.5 21.5ZM764.95-80Q684-80 627-137.05q-57-57.06-57-138Q570-356 627.05-413q57.06-57 138-57Q846-470 903-412.95q57 57.06 57 138Q960-194 902.95-137q-57.06 57-138 57Zm.05-60q57 0 96-39t39-96q0-57-39-96t-96-39q-57 0-96 39t-39 96q0 57 39 96t96 39Z"},
  "sport:Yüzme": {"type":"fill","color":"#0284C7","d":"M480-162q-38 0-66.5 21T343-120q-42 0-71-21t-67-21q-28 0-49 12.5T112-128q-11 5-21.5-2.5T80-152q0-14 9-24.5t22-15.5q21-9 40-20t54-11q46 0 75 21.5t67 21.5q38 0 62.5-21.5T480-223q46 0 75 21.5t67 21.5q38 0 63-21.5t71-21.5q35 0 54 11t39 20q13 5 22 15.5t9 24.5q0 14-10.5 21.5T848-128q-23-9-43-21.5T756-162q-38 0-65 21t-69 21q-42 0-73-21t-69-21Zm0-188q-38 0-64.5 21T347-308q-42 0-73-21t-69-21q-29 0-50.5 13T110-315q-11 5-20.5-3T80-338q0-13 9-22.5t21-14.5q21-8 40.5-19.5T205-406q46 0 73 19t65 19q38 0 64.5-19t72.5-19q46 0 73 19t65 19q38 0 65-19t73-19q35 0 54.5 11.5T851-375q12 5 20.5 14.5T880-338q0 12-9 20t-20 3q-23-9-44.5-22T756-350q-38 0-65 21t-69 21q-42 0-73-21t-69-21ZM288-516l135-135-54-54q-27-27-54-39t-64-16q-17-2-28.5-13.5T211-802q0-17 11.5-28t28.5-9q54 5 93 23t76 55l253 253q-11 9-25.5 13t-29.5 4q-38 0-65.5-21T480-533q-45 0-72 21t-65 21q-18 0-32.5-7T288-516Zm380-321q40 0 67.5 27.5T763-742q0 40-27.5 67.5T668-647q-40 0-67.5-27.5T573-742q0-40 27.5-67.5T668-837Z"},
  "sport:Tenis": {"type":"fill","color":"#4D7C0F","d":"M520-392q-89 0-139.5 13T297-333L144-180q-9 9-21 8.5t-21-9.11q-9-9.39-9-21.86 0-12.46 9-21.53l152-152q33-33 47-82.5T315-597q0-56.98 25-111.99T416-815q88-88 193.09-100Q714.17-927 782-859q68 68 56 174T738-491q-51 51-106.01 75-55.01 24-111.99 24Zm-107-99q49 49 133 36.5T697-534q66.88-66.58 79.94-149.29Q790-766 741-815q-49-49-132.5-36.5T458-772q-67 67-80.5 149.59Q364-539.83 413-491ZM736-40q-60 0-102-42t-42-102q0-60 42-102t102-42q60 0 102 42t42 102q0 60-42 102T736-40Zm0-60q36 0 60-24t24-60q0-36-24-60t-60-24q-36 0-60 24t-24 60q0 36 24 60t60 24Zm0-84Z"},
  "sport:Basketbol": {"type":"fill","color":"#C2410C","d":"M141-510h137q-7-48-28-90.5T198-674q-23 35-39 76t-18 88Zm541 0h137q-2-47-18-88t-39-76q-34 34-53.5 75T682-510ZM198-287q34-34 53.5-74.5T278-450H141q2 47 18 87.5t39 75.5Zm564 0q23-35 39-75.5t18-87.5H682q7 48 26.5 88.5T762-287ZM339-510h111v-309q-62 7-115.5 32T238-720q41 41 67 95t34 115Zm171 0h111q8-61 34.5-115t67.5-95q-43-42-97-67t-116-32v309Zm-60 369v-309H339q-8 61-34 114.5T238-241q43 42 94 67.5T450-141Zm60 0q67-7 118.5-32.5T723-241q-41-41-67.5-94.5T621-450H510v309Zm-30-334Zm0 395q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z"},
  "sport:Padel": {"type":"fill","color":"#7C3AED","d":"M270-368q20 21 46.5 31.5T370-326q27 0 53.5-10.5T470-368l37-37q21-21 31.5-47.5T549-506q0-27-10.5-53T507-606L351-763q-15-15-36.5-15.5T278-763L115-599q-16 16.09-16 37.55Q99-540 115-525l155 157Zm100 102q-38 0-75.5-15T228-325L72-482q-16-17-24-37.5T40-562q0-22 8-42.5T72-642l163-164q17-17 37.5-25t42.5-8q22 0 42 8t37 25l155 157q29.5 30 44.25 67.5T608-505q0 38-13.97 73.85Q580.06-395.29 551-366l220 222q9 8.8 9 20.9 0 12.1-9.21 21.1-9.22 9-21.5 9Q737-93 728-102L508-323q-29 29-64.5 43T370-266Zm417.5-347q-55.5 0-94-39.14-38.5-39.13-38.5-94.5Q655-802 693.66-841q38.65-39 93.34-39 56 0 94.5 38.95T920-747q0 55.51-38.5 94.76Q843-613 787.5-613Zm-.21-60q30.3 0 51.5-21.62Q860-716.24 860-747.12T838.79-799q-21.2-21-51.5-21Q757-820 736-799t-21 51.88q0 30.88 21 52.5T787.29-673Zm.71-74ZM321-555Z"},
  "sport:Yürüyüş": {"type":"fill","color":"#047857","d":"M419-378 345-63q-2 11-10.33 17t-19.19 6Q301-40 291.5-51T285-76l109-550-101 43v103q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.82-8.91-9-8.92-9-22.09v-122q0-9.33 4.88-16.72 4.87-7.39 13.12-11.28l174.29-73.22Q438-710 453.5-711.5T484-710q17 3 29.5 10.87Q526-691.25 534-679l42 66q16 24 35.5 43t42.5 33q17 10 34.5 16t36.5 9q12.11 2.25 20.05 10.87 7.95 8.63 7.95 21.38 0 12.75-8.78 21.25T723-452q-59-7-105.5-35.5T533-568l-38 152 82 74q5 4.55 7.5 10.24T587-320v250q0 12.75-8.68 21.37-8.67 8.63-21.5 8.63-12.82 0-21.32-8.63Q527-57.25 527-70v-210l-108-98Zm121.08-376q-30.08 0-51.58-21.42t-21.5-51.5q0-30.08 21.42-51.58t51.5-21.5q30.08 0 51.58 21.42t21.5 51.5q0 30.08-21.42 51.58t-51.5 21.5Z"},
  "sport:Trekking": {"type":"fill","color":"#57534E","d":"M420-379 351-65q-2 11-11 18t-20 7q-15 0-24.5-11.5T289-77l114-583q5-24 23-37t38-13q20 0 37.5 9t28.5 26l39 64q19 32 52.5 57t78.5 39v-55q0-8 6-14t14-6q8 0 14 6t6 14v510q0 8-6 14t-14 6q-8 0-14-6t-6-14v-394q-51-11-96-39t-80-69l-29 145 76 72q5 5 7 10.5t2 11.5v253q0 13-8.5 21.5T550-40q-13 0-21.5-8.5T520-70v-214l-100-95Zm-150-69-46-9q-12-2-18.5-12.5T201-492l30-157q5-29 31-44.5t57-9.5q12 2 19 13t5 23l-38 195q-2 12-12.5 19t-22.5 5Zm260-306q-30 0-51.5-21.5T457-827q0-30 21.5-51.5T530-900q30 0 51.5 21.5T603-827q0 30-21.5 51.5T530-754Z"},
  "sport:Voleybol": {"type":"fill","color":"#A21CAF","d":"M806-579q-29-97-108.5-163.5T510-819v69l296 171ZM297-412l153-90v-317q-41 5-79.5 17T297-767v355Zm-126 75 66-39v-343q-47 48-72 110.5T140-480q0 39 8 73.5t23 69.5Zm153 160 313-181-157-92-280 165q24 33 55.5 61.5T324-177Zm156 37q86 0 159-38.5T760-285l-65-38-297 173q20 5 41 7.5t41 2.5Zm309-198q18-38 25-77t6-83L510-679v177l279 164ZM480-480Zm0 400q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z"},
  "sport:Futbol": {"type":"fill","color":"#15803D","d":"M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 31.5-155.5t86-127Q252-817 325-848.5T480-880q83 0 155.5 31.5t127 86q54.5 54.5 86 127T880-480q0 82-31.5 155t-86 127.5q-54.5 54.5-127 86T480-80Zm205-493 69-24 18-64q-34-53-84-90.5T575-809l-65 43v70l175 123Zm-409 0 174-123v-70l-64-43q-63 20-113 57.5T189-661l22 64 65 24Zm-54 320 60-7 39-65-62-191-71-24-48 39q0 72 16 131.5T222-253Zm258 113q27 0 54.5-5t57.5-13l33-72-32-55H368l-32 55 33 72q26 8 55 13t56 5ZM374-345h208l61-183-163-117-166 117 60 183Zm365 92q49-57 65-116.5T820-501l-48-33-70 18-62 191 38 65 61 7Z"},
  "sport:Kano": {"type":"fill","color":"#0E7490","d":"M120-40h-10q-13 0-21.5-8.5T80-70q0-13 8.5-21.5T110-100h10q26 0 51-7t49-25q8-7 20-7t20 7q24 18 49 25t51 7q25 0 50.5-7.5T460-132q9-6 20.5-6t19.5 6q24 18 49 25t51 7q25 0 50.5-7.5T700-132q8-6 20-6t20 6q24 17 49.5 24.5T840-100h10q13 0 21.5 8.5T880-70q0 13-8.5 21.5T850-40h-10q-29 0-59.5-8.5T720-80q-30 23-60.5 31.5T600-40q-29 0-59.5-8.5T480-80q-30 23-60.5 31.5T360-40q-29 0-59.5-8.5T240-80q-30 23-60.5 31.5T120-40Zm360-554q-30 0-51.5-21.5T407-667q0-30 21.5-51.5T480-740q30 0 51.5 21.5T553-667q0 30-21.5 51.5T480-594ZM360-196q-24 0-47.5-9.5T269-232q-14-11-30-11.5t-29 9.5q-9 7-18 13.5T174-209q-14-3-29.5-6.5T113-224q-41-11-41-36t41-36q45-12 92-22t88-17l56-179q8-28 34-39t51 2l106 56 121-64 70-162-16-41q-2-6-1.5-12t2.5-11l31-67q5-11 16.5-15.5t22.5.5l55 25q11 5 15.5 16.5T856-803l-30 67q-2 5-7 9t-10 6l-41 16-156 363q57 7 118.5 19.5T847-296q39 11 39 36t-39 36q-16 5-31.5 8.5T786-209q-9-5-18-11.5T750-234q-13-10-29-9.5T691-232q-20 17-43.5 26.5T600-196q-24 0-47.5-9.5T509-232q-13-11-29-11t-29 11q-20 17-43.5 26.5T360-196Zm209-151 52-124-81 42-76-38-36 117h52q23 0 44.5.5T569-347Z"},
  "sport:Kürek": {"type":"fill","color":"#1E40AF","d":"m713-21-82-82q-5-5-7-10t-2-11v-50L301-495q-6 2-12.5 3t-11.5 1v-53q49-2 111-29t93-61l58-63q12-13 27.5-21t32.5-8q32 0 55 23t23 55v248q0 30-13.5 61T630-297L516-411v-174q-30 26-67 46t-70 32l288 288h50q6 0 11 2t10 7l82 82q9 9 9 21t-9 21l-65 65q-9 9-21 9t-21-9ZM350-288 227-166q-9 9-22 9t-22-9q-9-9-9.5-22.5T183-211l183-182 105 105H350Zm254-486q-30 0-51.5-21.5T531-847q0-30 21.5-51.5T604-920q30 0 51.5 21.5T677-847q0 30-21.5 51.5T604-774ZM277-491q-11 0-18.5-8t-7.5-19q0-11 7.5-18.5T277-544q11 0 19 7.5t8 18.5q0 11-8 19t-19 8Z"},
  "sport:Crossfit": {"type":"fill","color":"#475569","d":"M268-650 147-529q-9 9-21 9t-21-9q-8-8-8.5-20.5T104-571l36-37-35-35q-9-9-9-21t9-21l64-64-21-21q-9-9-9-21t9-21q8-8 20.5-8.5T190-813l22 21 63-63q9-9 21-9t21 9l35 35 37-36q9-8 21-8t21 9q9 9 9 21t-9 21L310-692l382 382 121-121q9-9 21-9t21 9q8 8 8.5 20.5T856-389l-36 37 35 35q9 9 9 21t-9 21l-65 65 21 21q9 9 9 21t-9 21q-9 9-21 9t-21-9l-21-21-63 63q-9 9-21 9t-21-9l-35-35-37 36q-9 8-21 8t-21-9q-9-9-9-21t9-21l121-121-382-382Z"},
  "sport:Pilates": {"type":"fill","color":"#BE185D","d":"m489-108-19-370-149-52H70q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32Q57.25-590 70-590h213l253-181q10-7 20.96-5.53 10.96 1.46 19 10.26Q584-756 583-743q-1 13-12 21l-123 88 97 34 320-188q8-5 17.92-2.87 9.92 2.13 18 11.35 8.08 8.52 6.55 19.86Q905.94-748.32 896-741L574-507l-22 399q-.8 11.79-10.4 19.89Q532-80 518.15-80q-11.66 0-20.04-8.11-8.38-8.1-9.11-19.89ZM240.08-647q-30.08 0-51.58-21.42t-21.5-51.5q0-30.08 21.42-51.58t51.5-21.5q30.08 0 51.58 21.42t21.5 51.5q0 30.08-21.42 51.58t-51.5 21.5Z"},
  "sport:Yoga": {"type":"fill","color":"#DB2777","d":"M261-160q-26 0-43-17t-17-43q0-18 9-34.5t26-23.5l172-68v-138q-60 73-121.5 114T150-322q-12 2-21-7t-9-22q0-12 8.5-21t20.5-11q58-7 107-37t89-81l58-65q10-12 23.5-20t29.5-8h48q16 0 30 8t24 20l58 65q42 49 90 80t105 38q12 2 20.5 11t8.5 21q0 13-9 22t-21 7q-75-7-136.5-48T552-484v138l172 68q17 7 26 23.5t9 34.5q0 26-17 43t-43 17H396v-11q0-26 16-42t42-16h133q8 0 14-6t6-14q0-8-6-14t-14-6H454q-44 0-70 27t-26 71v11h-97Zm219-494q-30 0-51.5-21.5T407-727q0-30 21.5-51.5T480-800q30 0 51.5 21.5T553-727q0 30-21.5 51.5T480-654Z"},
  "sport:Canicross": {"type":"fill","color":"#92400E","d":"M169.86-485Q132-485 106-511.14t-26-64Q80-613 106.14-639t64-26Q208-665 234-638.86t26 64Q260-537 233.86-511t-64 26Zm185-170Q317-655 291-681.14t-26-64Q265-783 291.14-809t64-26Q393-835 419-808.86t26 64Q445-707 418.86-681t-64 26Zm250 0Q567-655 541-681.14t-26-64Q515-783 541.14-809t64-26Q643-835 669-808.86t26 64Q695-707 668.86-681t-64 26Zm185 170Q752-485 726-511.14t-26-64Q700-613 726.14-639t64-26Q828-665 854-638.86t26 64Q880-537 853.86-511t-64 26ZM266-75q-42 0-69-31.53-27-31.52-27-74.47 0-42 25.5-74.5T250-318q22-22 41-46.5t36-50.5q29-44 65-82t88-38q52 0 88.5 38t65.5 83q17 26 35.5 50t40.5 46q29 30 54.5 62.5T790-181q0 42.95-27 74.47Q736-75 694-75q-54 0-107-9t-107-9q-54 0-107 9t-107 9Z"},
  "sport:Bikejoring": {"type":"fill","color":"#78350F","d":"M169.86-485Q132-485 106-511.14t-26-64Q80-613 106.14-639t64-26Q208-665 234-638.86t26 64Q260-537 233.86-511t-64 26Zm185-170Q317-655 291-681.14t-26-64Q265-783 291.14-809t64-26Q393-835 419-808.86t26 64Q445-707 418.86-681t-64 26Zm250 0Q567-655 541-681.14t-26-64Q515-783 541.14-809t64-26Q643-835 669-808.86t26 64Q695-707 668.86-681t-64 26Zm185 170Q752-485 726-511.14t-26-64Q700-613 726.14-639t64-26Q828-665 854-638.86t26 64Q880-537 853.86-511t-64 26ZM266-75q-42 0-69-31.53-27-31.52-27-74.47 0-42 25.5-74.5T250-318q22-22 41-46.5t36-50.5q29-44 65-82t88-38q52 0 88.5 38t65.5 83q17 26 35.5 50t40.5 46q29 30 54.5 62.5T790-181q0 42.95-27 74.47Q736-75 694-75q-54 0-107-9t-107-9q-54 0-107 9t-107 9Z"},
  "sport:Dog Triatlon": {"type":"fill","color":"#9A3412","d":"M169.86-485Q132-485 106-511.14t-26-64Q80-613 106.14-639t64-26Q208-665 234-638.86t26 64Q260-537 233.86-511t-64 26Zm185-170Q317-655 291-681.14t-26-64Q265-783 291.14-809t64-26Q393-835 419-808.86t26 64Q445-707 418.86-681t-64 26Zm250 0Q567-655 541-681.14t-26-64Q515-783 541.14-809t64-26Q643-835 669-808.86t26 64Q695-707 668.86-681t-64 26Zm185 170Q752-485 726-511.14t-26-64Q700-613 726.14-639t64-26Q828-665 854-638.86t26 64Q880-537 853.86-511t-64 26ZM266-75q-42 0-69-31.53-27-31.52-27-74.47 0-42 25.5-74.5T250-318q22-22 41-46.5t36-50.5q29-44 65-82t88-38q52 0 88.5 38t65.5 83q17 26 35.5 50t40.5 46q29 30 54.5 62.5T790-181q0 42.95-27 74.47Q736-75 694-75q-54 0-107-9t-107-9q-54 0-107 9t-107 9Z"},
  "sport:Diğer": {"type":"fill","color":"#114956","d":"M440-200q-101 0-170.5-69.5T200-440q0-11 1-23t3-21q-5 2-12 3t-12 1q-44 0-72-28t-28-72q0-44 28-72t72-28q31 0 57 18.5t37 46.5q31-28 74.5-46.5T441-680h409q13 0 21.5 8.5T880-650v60q0 13-8.5 21.5T850-560H680v120q0 101-69.5 170.5T440-200ZM180-540q18 0 29-11t11-29q0-18-11-29t-29-11q-18 0-29 11t-11 29q0 18 11 29t29 11Zm260 240q60 0 100-40t40-100q0-60-40-100t-100-40q-60 0-100 40t-40 100q0 60 40 100t100 40Zm0-60q33 0 56.5-23.5T520-440q0-33-23.5-56.5T440-520q-33 0-56.5 23.5T360-440q0 33 23.5 56.5T440-360Zm0-80Z"},
};

// ── Çizim (5 Aralık 2026, Melih onayladı; 2. tur). Degrade YOK: düz renkler, beyaz kesim kenarı, düz gölge
// (çıkartma gibi). Her aile kendi silüeti + renk dünyası + küçük sahne + büyük ikon (FAM); branşlar kurdeleli
// madalya, zemin o sporun sahnesi (SPORT_SCENE). Seviye çerçeve renginden: bronz / gümüş / altın (altında
// arkada ışın); altta eşik sayısı. Tek seferlik: Deep Teal çerçeve + sarı yıldız hapı. Yeni aile → FAM'a da eklenir.
const C = 120, CY = 116; // merkez
const P = (pts) => "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L") + " Z";
const poly = (n, r, rot = -90, cx = C, cy = CY) =>
  Array.from({ length: n }, (_, i) => { const a = ((rot + (360 / n) * i) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

// ── Silüetler: k = içe kayma ──
const SHAPES = {
  circle: (k) => { const r = 94 - k; return `M${C - r} ${CY} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`; },
  hex: (k) => P(poly(6, 100 - k * 1.12, -90)),
  oct: (k) => P(poly(8, 99 - k * 1.08, -67.5)),
  shield: (k) => `M${C} ${20 + k} L${206 - k} ${44 + k * 0.7} L${206 - k} ${118} Q${206 - k} ${180 - k * 0.3} ${C} ${216 - k * 1.2} Q${34 + k} ${180 - k * 0.3} ${34 + k} 118 L${34 + k} ${44 + k * 0.7} Z`,
  tile: (k) => { const s = 88 - k, r = 30 - k * 0.6; return `M${C - s + r} ${CY - s} H${C + s - r} Q${C + s} ${CY - s} ${C + s} ${CY - s + r} V${CY + s - r} Q${C + s} ${CY + s} ${C + s - r} ${CY + s} H${C - s + r} Q${C - s} ${CY + s} ${C - s} ${CY + s - r} V${CY - s + r} Q${C - s} ${CY - s} ${C - s + r} ${CY - s} Z`; },
  arch: (k) => { const w = 84 - k, top = 24 + k, bot = 208 - k; return `M${C - w} ${bot - 18} V${top + w} A${w} ${w} 0 0 1 ${C + w} ${top + w} V${bot - 18} Q${C + w} ${bot} ${C + w - 18} ${bot} H${C - w + 18} Q${C - w} ${bot} ${C - w} ${bot - 18} Z`; },
  house: (k) => `M${C} ${18 + k * 1.3} L${210 - k} ${92 + k * 0.3} V${200 - k} Q${210 - k} ${212 - k} ${198 - k} ${212 - k} H${42 + k} Q${30 + k} ${212 - k} ${30 + k} ${200 - k} V${92 + k * 0.3} Z`,
  burst: (k) => P(Array.from({ length: 28 }, (_, i) => { const r = (i % 2 ? 86 : 100) - k; const a = ((-90 + (360 / 28) * i) * Math.PI) / 180; return [C + r * Math.cos(a), CY + r * Math.sin(a)]; })),
  diamond: (k) => { const r = 104 - k * 1.35, q = 16; return `M${C} ${CY - r + q} Q${C} ${CY - r} ${C + q * 0.7} ${CY - r + q * 0.7} L${C + r - q * 0.7} ${CY - q * 0.7} Q${C + r} ${CY} ${C + r - q * 0.7} ${CY + q * 0.7} L${C + q * 0.7} ${CY + r - q * 0.7} Q${C} ${CY + r} ${C - q * 0.7} ${CY + r - q * 0.7} L${C - r + q * 0.7} ${CY + q * 0.7} Q${C - r} ${CY} ${C - r + q * 0.7} ${CY - q * 0.7} L${C - q * 0.7} ${CY - r + q * 0.7} Q${C} ${CY - r} ${C} ${CY - r + q} Z`; },
  bubble: (k) => { const r = 86 - k; return `M${C + r} ${CY - 6} A${r} ${r} 0 1 0 ${C - r * 0.62} ${CY - 6 + r * 0.78} L${C - r * 0.86 + k * 0.4} ${CY + r + 14 - k * 1.2} L${C - r * 0.18} ${CY - 6 + r * 0.98} A${r} ${r} 0 0 0 ${C + r} ${CY - 6} Z`; },
  pennant: (k) => `M${40 + k} ${22 + k} H${200 - k} V${206 - k * 1.3} L${C} ${172 - k * 0.2} L${40 + k} ${206 - k * 1.3} Z`,
  star: (k) => P(Array.from({ length: 10 }, (_, i) => { const r = (i % 2 ? 58 : 106) - k * (i % 2 ? 0.7 : 1.5); const a = ((-90 + 36 * i) * Math.PI) / 180; return [C + r * Math.cos(a), CY + 8 + r * Math.sin(a)]; })),
  ticket: (k) => { const x0 = 30 + k, x1 = 210 - k, y0 = 40 + k, y1 = 192 - k, n = 16 - k * 0.4; return `M${x0 + 12} ${y0} H${x1 - 12} Q${x1} ${y0} ${x1} ${y0 + 12} V${CY - n} A${n} ${n} 0 0 0 ${x1} ${CY + n} V${y1 - 12} Q${x1} ${y1} ${x1 - 12} ${y1} H${x0 + 12} Q${x0} ${y1} ${x0} ${y1 - 12} V${CY + n} A${n} ${n} 0 0 0 ${x0} ${CY - n} V${y0 + 12} Q${x0} ${y0} ${x0 + 12} ${y0} Z`; },
  scallop: (k) => { const n = 16, R = 90 - k, b = 8; let d = ""; for (let i = 0; i < n; i++) { const a0 = (2 * Math.PI * i) / n, a1 = (2 * Math.PI * (i + 1)) / n, am = (a0 + a1) / 2; const p0 = [C + R * Math.cos(a0), CY + R * Math.sin(a0)], p1 = [C + R * Math.cos(a1), CY + R * Math.sin(a1)], pm = [C + (R + b * 2) * Math.cos(am), CY + (R + b * 2) * Math.sin(am)]; d += (i ? " Q" : `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q`) + `${pm[0].toFixed(1)} ${pm[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`; } return d + " Z"; },
  card: (k) => { const x0 = 46 + k, x1 = 194 - k, y0 = 18 + k, y1 = 214 - k, r = 22 - k * 0.5; return `M${x0 + r} ${y0} H${x1 - r} Q${x1} ${y0} ${x1} ${y0 + r} V${y1 - r} Q${x1} ${y1} ${x1 - r} ${y1} H${x0 + r} Q${x0} ${y1} ${x0} ${y1 - r} V${y0 + r} Q${x0} ${y0} ${x0 + r} ${y0} Z`; },
  dome: (k) => { const r = 100 - k; return `M${C - r} ${158 - k * 0.2} A${r} ${r} 0 0 1 ${C + r} ${158 - k * 0.2} V${186 - k} Q${C + r} ${204 - k} ${C + r - 18} ${204 - k} H${C - r + 18} Q${C - r} ${204 - k} ${C - r} ${186 - k} Z`; },
  stadium: (k) => { const rx = 104 - k, ry = 84 - k; return `M${C - rx} ${CY} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`; },
  medal: (k) => { const r = 82 - k; return `M${C - r} ${CY + 18} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`; },
};

// ── Sahne parçaları ──
const rect = (x, y, w, h, f, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const circ = (cx, cy, r, f, extra = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${extra}/>`;
const hills = (y, amp, f, ph = 0) => { let d = `M0 ${y}`; for (let x = 0; x <= 240; x += 20) d += ` L${x} ${(y - amp * Math.sin((x / 240) * Math.PI * 2 + ph)).toFixed(1)}`; return `<path d="${d} L240 240 L0 240 Z" fill="${f}"/>`; };
const waves = (y, f, a = 5, n = 6) => { let d = `M0 ${y}`; const w = 240 / n; for (let i = 0; i < n; i++) d += ` q${w / 4} ${-a} ${w / 2} 0 t${w / 2} 0`; return `<path d="${d} V240 H0 Z" fill="${f}"/>`; };
const rays = (cx, cy, f, n = 16, op = 0.18) => Array.from({ length: n }, (_, i) => { const a = (360 / n) * i; return `<path d="M${cx} ${cy} L${cx + 200 * Math.cos(((a - 4) * Math.PI) / 180)} ${cy + 200 * Math.sin(((a - 4) * Math.PI) / 180)} L${cx + 200 * Math.cos(((a + 4) * Math.PI) / 180)} ${cy + 200 * Math.sin(((a + 4) * Math.PI) / 180)} Z" fill="${f}" opacity="${op}"/>`; }).join("");
const dots = (f, seed = 1, n = 14, r = 2) => { let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; return Array.from({ length: n }, () => circ((rnd() * 220 + 10).toFixed(0), (rnd() * 120 + 10).toFixed(0), (r * (0.5 + rnd())).toFixed(1), f, `opacity="${(0.4 + rnd() * 0.6).toFixed(2)}"`)).join(""); };
const mountains = (base, f1, f2, snow) =>
  `<path d="M-10 ${base} L60 ${base - 70} L95 ${base - 40} L140 ${base - 96} L200 ${base - 30} L250 ${base - 60} L250 240 L-10 240 Z" fill="${f1}"/>` +
  (snow ? `<path d="M140 ${base - 96} L124 ${base - 74} L134 ${base - 78} L142 ${base - 70} L150 ${base - 80} L158 ${base - 74} Z" fill="${snow}"/><path d="M60 ${base - 70} L48 ${base - 53} L58 ${base - 56} L66 ${base - 50} Z" fill="${snow}"/>` : "") +
  `<path d="M-10 ${base + 20} L40 ${base - 20} L90 ${base + 6} L150 ${base - 34} L250 ${base + 14} L250 240 L-10 240 Z" fill="${f2}"/>`;
const lanes = (y, f, line, n = 4) => rect(0, y, 240, 240 - y, f) + Array.from({ length: n }, (_, i) => `<path d="M${-40 + i * 10} 240 Q120 ${y + 6 + i * 14} ${280 - i * 10} 240" fill="none" stroke="${line}" stroke-width="2" opacity=".85"/>`).join("");
const road = (y, f, line) => `<path d="M100 ${y} L140 ${y} L220 240 L20 240 Z" fill="${f}"/><path d="M120 ${y + 6} V${y + 20} M120 ${y + 34} V${y + 56} M120 ${y + 74} V${y + 110}" stroke="${line}" stroke-width="4" stroke-dasharray="0"/>`;
const tree = (x, y, s, f, t) => `<rect x="${x - 2 * s}" y="${y}" width="${4 * s}" height="${10 * s}" fill="${t}"/><circle cx="${x}" cy="${y - 4 * s}" r="${11 * s}" fill="${f}"/>`;
const paws = (f) => [[40, 200, -20], [64, 186, 10], [92, 196, -10], [118, 180, 15], [150, 190, -15], [178, 174, 10], [204, 184, -10]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.7)" fill="${f}" opacity=".55"><ellipse cx="0" cy="4" rx="7" ry="6"/><circle cx="-7" cy="-5" r="3"/><circle cx="-2" cy="-9" r="3"/><circle cx="4" cy="-9" r="3"/><circle cx="8" cy="-4" r="3"/></g>`).join("");

// ── Aileler: biçim, renkler, sahne ──
// pal: [gök/zemin, uzak, yakın, vurgu]
const FAM = {
  "ilk-adim":      { shape: "circle",  pal: ["#FFE3B3", "#F7B267", "#EE8434", "#ffffff"], ink: "#7A3E10", scene: (p) => rays(120, 150, "#fff", 14, 0.35) + circ(120, 150, 34, "#FFD166") + hills(160, 8, p[1]) + `<path d="M120 152 Q150 180 104 200 Q70 216 120 250" fill="none" stroke="${p[2]}" stroke-width="26"/><path d="M120 152 Q150 180 104 200 Q70 216 120 250" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 8" opacity=".8"/>` },
  "duzenli":       { shape: "tile",    pal: ["#D6F0EE", "#9ED9D2", "#00a499", "#ffffff"], ink: "#0B5D57", scene: (p) => Array.from({ length: 20 }, (_, i) => rect(30 + (i % 5) * 38, 34 + Math.floor(i / 5) * 40, 30, 32, i % 3 === 0 ? p[1] : "#ffffff", `rx="6" opacity=".9"`)).join("") },
  "seri":          { shape: "shield",  pal: ["#3A0F2E", "#8E1B3B", "#F25C54", "#FFD166"], scene: (p) => rays(120, 210, "#F7B267", 12, 0.25) + `<path d="M0 240 Q60 150 120 200 Q180 120 240 190 V240 Z" fill="${p[1]}"/>` + dots("#FFD166", 3, 18, 2.5) },
  "erkenci":       { shape: "arch",    pal: ["#FFB4A2", "#E5989B", "#6D597A", "#FFF1C1"], scene: (p) => `<rect width="240" height="240" fill="#FFCDB2"/>` + rays(120, 168, "#fff", 18, 0.3) + circ(120, 168, 46, "#FFE66D") + hills(170, 10, p[1], 1) + hills(196, 8, p[2], 2.5) },
  "gezgin":        { shape: "hex",     pal: ["#CDEAC0", "#8CC084", "#4E8B5A", "#ffffff"], scene: (p) => `<path d="M10 40 L80 60 L160 34 L230 56 L230 210 L160 190 L80 214 L10 194 Z" fill="#F6F1D5"/><path d="M80 60 V214 M160 34 V190" stroke="#E2D9A8" stroke-width="3"/><path d="M30 170 Q70 120 110 150 T200 80" fill="none" stroke="#E76F51" stroke-width="4" stroke-dasharray="8 7"/>` + circ(30, 170, 7, "#E76F51") + circ(200, 80, 7, "#E76F51") },
  "cok-yonlu":     { shape: "oct",     pal: ["#ffffff", "#643e87", "#00a499", "#F4F818"], scene: () => rect(0, 0, 120, 118, "#643e87") + rect(120, 0, 120, 118, "#00a499") + rect(0, 118, 120, 122, "#F25C54") + rect(120, 118, 120, 122, "#114956") },
  "takim-oyuncusu":{ shape: "shield",  pal: ["#C7D2FE", "#818CF8", "#4F46E5", "#ffffff"], ink: "#312E81", scene: (p) => rect(0, 150, 240, 90, "#4F46E5") + `<path d="M0 150 H240" stroke="#fff" stroke-width="3" opacity=".6"/>` + circ(120, 190, 30, "none", `stroke="#fff" stroke-width="3" opacity=".6"`) + dots("#fff", 7, 10, 2) },
  "kurucu":        { shape: "pennant", pal: ["#BDE0FE", "#A2D2FF", "#3D5A80", "#E63946"], ink: "#1D3557", scene: (p) => mountains(170, "#98C1D9", "#3D5A80", "#ffffff") },
  "organizator":   { shape: "burst",   pal: ["#FFF3B0", "#F4F818", "#E09F3E", "#114956"], scene: (p) => rays(120, 116, "#E09F3E", 14, 0.3) + dots("#E09F3E", 11, 20, 3) },
  "ev-sahibi":     { shape: "house",   pal: ["#FDE2E4", "#FAD2E1", "#C9184A", "#FFD166"], scene: (p) => rect(0, 0, 240, 240, "#2B2D42") + dots("#FFD166", 5, 16, 1.6) + `<path d="M80 214 L80 110 L160 110 L160 214 Z" fill="#FFD166"/><path d="M80 110 L118 122 L118 226 L80 214 Z" fill="#C9184A"/><path d="M40 240 L80 214 L160 214 L230 240 Z" fill="#FFD166" opacity=".45"/>` , glyphOff: true },
  "sohbetci":      { shape: "bubble",  pal: ["#CAF0F8", "#90E0EF", "#0077B6", "#ffffff"], ink: "#03045E", scene: (p) => Array.from({ length: 6 }, (_, i) => rect(30 + (i % 2) * 60, 40 + i * 26, 120 - (i % 3) * 20, 14, i % 2 ? "#90E0EF" : "#ffffff", `rx="7" opacity=".7"`)).join("") },
  "davetci":       { shape: "ticket",  pal: ["#FFE5EC", "#FFB3C6", "#FB6F92", "#ffffff"], ink: "#8B1E3F", scene: (p) => `<path d="M30 70 L120 130 L210 70" fill="none" stroke="#fff" stroke-width="6" opacity=".6"/>` + `<path d="M150 40 V190" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" opacity=".7"/>` + dots("#fff", 9, 10, 2) },
  "rotaci":        { shape: "diamond", pal: ["#D8F3DC", "#95D5B2", "#2D6A4F", "#FFB703"], ink: "#1B4332", scene: (p) => Array.from({ length: 7 }, (_, i) => `<ellipse cx="${130 - i * 3}" cy="${118 + i * 2}" rx="${18 + i * 16}" ry="${12 + i * 12}" fill="none" stroke="#2D6A4F" stroke-width="1.6" opacity="${0.5 - i * 0.04}"/>`).join("") + `<path d="M30 190 Q70 150 100 170 T170 90 T220 60" fill="none" stroke="#FFB703" stroke-width="5" stroke-linecap="round"/>` },
  "programci":     { shape: "scallop", pal: ["#E0E1DD", "#778DA9", "#415A77", "#F4F818"], scene: (p) => rect(0, 0, 240, 240, "#1B263B") + Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; return `<path d="M${120 + 74 * Math.cos(a)} ${116 + 74 * Math.sin(a)} L${120 + 84 * Math.cos(a)} ${116 + 84 * Math.sin(a)}" stroke="#F4F818" stroke-width="${i % 3 ? 2 : 4}"/>`; }).join("") },
  "kendini-tanit": { shape: "card",    pal: ["#F1FAEE", "#A8DADC", "#457B9D", "#1D3557"], scene: (p) => rect(0, 0, 240, 62, "#457B9D") + rect(102, 26, 36, 8, "#F1FAEE", `rx="4"`) + rect(70, 176, 100, 8, "#A8DADC", `rx="4"`) + rect(86, 192, 68, 8, "#A8DADC", `rx="4"`) },
  "tempo":         { shape: "dome",    pal: ["#FFF0F3", "#FFB3C1", "#FF4D6D", "#590D22"], scene: (p) => rect(0, 0, 240, 240, "#590D22") + [["#4CC9F0", 200, 240], ["#F4F818", 240, 290], ["#FF4D6D", 290, 340]].map(([c, a0, a1]) => { const r = 76, p0 = [120 + r * Math.cos((a0 * Math.PI) / 180), 158 + r * Math.sin((a0 * Math.PI) / 180)], p1 = [120 + r * Math.cos((a1 * Math.PI) / 180), 158 + r * Math.sin((a1 * Math.PI) / 180)]; return `<path d="M${p0[0]} ${p0[1]} A${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}" fill="none" stroke="${c}" stroke-width="14"/>`; }).join("") },
  "kalabalik":     { shape: "stadium", pal: ["#264653", "#2A9D8F", "#E9C46A", "#F4A261"], scene: (p) => rect(0, 0, 240, 240, "#264653") + Array.from({ length: 5 }, (_, r) => Array.from({ length: 14 }, (_, i) => circ(10 + i * 17 + (r % 2) * 8, 150 + r * 16, 7, ["#2A9D8F", "#E9C46A", "#F4A261", "#E76F51"][(i + r) % 4])).join("")).join("") + rays(120, 40, "#fff", 10, 0.12) },
  "oncu":          { shape: "star",    pal: ["#10002B", "#3C096C", "#7B2CBF", "#F4F818"], scene: (p) => rect(0, 0, 240, 240, "#10002B") + dots("#fff", 21, 26, 1.6) + circ(190, 60, 22, "#7B2CBF") + `<path d="M40 220 Q100 160 120 120" fill="none" stroke="#F4F818" stroke-width="10" stroke-linecap="round" opacity=".6"/>` },
};

// Branş sahneleri (madalya biçimi; zemin rengi branş rengi)
const SPORT_SCENE = {
  "Koşu": (c) => rect(0, 0, 240, 240, "#FFE1E8") + lanes(150, c, "#fff"),
  "Bisiklet": (c) => rect(0, 0, 240, 240, "#FBEFD5") + hills(150, 12, "#E9C46A", 1) + road(140, "#5C5552", "#fff"),
  "Yüzme": (c) => rect(0, 0, 240, 240, c) + Array.from({ length: 5 }, (_, i) => `<path d="M${20 + i * 50} 0 V240" stroke="#fff" stroke-width="3" stroke-dasharray="10 8" opacity=".5"/>`).join("") + waves(160, "#7DD3FC", 6),
  "Triatlon": (c) => rect(0, 0, 240, 100, "#38BDF8") + rect(0, 100, 240, 70, "#94A3B8") + rect(0, 170, 240, 70, "#F97316") + `<path d="M0 135 H240" stroke="#fff" stroke-width="3" stroke-dasharray="12 10"/>`,
  "Yürüyüş": (c) => rect(0, 0, 240, 240, "#DCFCE7") + hills(150, 10, "#86EFAC", 1) + `<path d="M120 150 Q160 190 90 240" fill="none" stroke="#FDE68A" stroke-width="22"/>` + tree(50, 140, 1, c, "#78350F") + tree(196, 132, 1.2, c, "#78350F"),
  "Trekking": (c) => rect(0, 0, 240, 240, "#E7E5E4") + mountains(190, "#A8A29E", c, "#fff"),
  "Tenis": (c) => rect(0, 0, 240, 240, "#3F6212") + `<path d="M40 40 H200 V200 H40 Z M40 120 H200 M70 40 V200 M170 40 V200 M70 80 H170 M70 160 H170 M120 80 V160" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`,
  "Padel": (c) => rect(0, 0, 240, 240, "#4C1D95") + `<path d="M40 30 H200 V210 H40 Z M40 120 H200 M120 70 V170 M40 70 H200 M40 170 H200" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>`,
  "Basketbol": (c) => rect(0, 0, 240, 240, "#FDBA74") + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 20} 0 V240" stroke="#F59E0B" stroke-width="2" opacity=".5"/>`).join("") + `<circle cx="120" cy="240" r="70" fill="none" stroke="#fff" stroke-width="4"/><path d="M0 120 H240" stroke="#fff" stroke-width="4"/>`,
  "Voleybol": (c) => rect(0, 0, 240, 240, "#FEF3C7") + rect(0, 150, 240, 90, "#FCD34D") + `<path d="M0 120 H240" stroke="${c}" stroke-width="5"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 20} 120 V150" stroke="${c}" stroke-width="1.5"/>`).join("") + `<path d="M0 150 H240" stroke="${c}" stroke-width="3"/>`,
  "Futbol": (c) => Array.from({ length: 8 }, (_, i) => rect(i * 30, 0, 30, 240, i % 2 ? c : "#22C55E")).join("") + `<circle cx="120" cy="120" r="44" fill="none" stroke="#fff" stroke-width="4"/><path d="M120 0 V240" stroke="#fff" stroke-width="4"/>`,
  "Kano": (c) => rect(0, 0, 240, 240, "#CFFAFE") + hills(120, 8, "#67E8F9", 2) + waves(140, c, 6) + waves(180, "#155E75", 5, 5),
  "Kürek": (c) => rect(0, 0, 240, 240, "#DBEAFE") + waves(130, "#93C5FD", 5) + waves(165, c, 6, 5) + waves(200, "#1E3A8A", 5, 4),
  "Crossfit": (c) => rect(0, 0, 240, 240, "#1E293B") + [40, 200].map((x) => `<circle cx="${x}" cy="186" r="40" fill="${c}"/><circle cx="${x}" cy="186" r="12" fill="#1E293B"/>`).join("") + rect(40, 182, 160, 8, "#94A3B8"),
  "Pilates": (c) => rect(0, 0, 240, 240, "#FCE7F3") + circ(120, 150, 56, "#F9A8D4") + rect(0, 170, 240, 70, c),
  "Yoga": (c) => rect(0, 0, 240, 240, "#FDF2F8") + rays(120, 160, "#F472B6", 16, 0.25) + circ(120, 160, 50, "#FBCFE8") + hills(176, 6, c, 1),
  "Canicross": (c) => rect(0, 0, 240, 240, "#FEF3C7") + hills(150, 10, "#FCD34D", 1) + paws(c),
  "Bikejoring": (c) => rect(0, 0, 240, 240, "#FFEDD5") + hills(150, 10, "#FDBA74", 1) + road(130, "#7C2D12", "#FFEDD5") + paws("#fff"),
  "Dog Triatlon": (c) => rect(0, 0, 240, 100, "#7DD3FC") + rect(0, 100, 240, 140, "#FED7AA") + paws(c),
  "Diğer": (c) => rect(0, 0, 240, 240, "#CCE5E3"),
};

// ── Metal ve seviye süsleri ──
const starPath = (cx, cy, r) => P(Array.from({ length: 10 }, (_, i) => { const rr = i % 2 ? r * 0.45 : r; const a = ((-90 + 36 * i) * Math.PI) / 180; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; }));

function heroGlyph(glyph, size = 84, cx = C, cy = CY, color = "#ffffff") {
  if (!glyph) return "";
  const x = cx - size / 2, y = cy - size / 2;
  if (glyph.type === "fill") {
    const one = (dx, dy, f) => `<svg x="${x + dx}" y="${y + dy}" width="${size}" height="${size}" viewBox="0 -960 960 960"><path d="${glyph.d}" fill="${f}"/></svg>`;
    return one(0, 0, color);
  }
  const one = (dx, dy, f, w) => `<svg x="${x + dx}" y="${y + dy}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${glyph.svg}</svg>`;
  return one(0, 0, color, 2.2);
}

// Düz (degradesiz) sticker stili: beyaz kesim kenarı + düz gölge + seviye rengi halka + sahne + büyük ikon.
// Seviye: renk (bronz / gümüş / altın, düz) + altın seviyede arkada ışın; altta sayı (kaç etkinlik, kaç hafta…).
const TIER = {
  1: { ring: "#D9894F", ink: "#ffffff", pill: "#B8662C" },
  2: { ring: "#AEBBC7", ink: "#24323F", pill: "#8797A6" },
  3: { ring: "#F7B928", ink: "#4A3200", pill: "#E09B00" },
  special: { ring: "#114956", ink: "#114956", pill: "#F4F818" },
};
function badgeSvgFlat(code, uid = code, size) {
  const b = BADGE_BY_CODE[code];
  if (!b) return "";
  const f = b.family;
  const id = `y${uid.replace(/[^a-zA-Z0-9]/g, "")}`;
  const T = TIER[b.tier];
  const isSport = !!f.sport;
  const conf = isSport ? { shape: "medal" } : FAM[f.key];
  const shape = SHAPES[conf.shape];
  const glyph = BADGE_GLYPHS[f.glyph];
  const sportColor = isSport ? glyph.color : null;
  const scene = isSport ? (SPORT_SCENE[f.sport] || SPORT_SCENE["Diğer"])(sportColor) : `<rect width="240" height="240" fill="${conf.pal[0]}"/>` + conf.scene(conf.pal);
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 252 262"${size ? ` width="${size}" height="${Math.round(size * 262 / 252)}"` : ""}>`;
  out += `<defs><clipPath id="${id}c"><path d="${shape(12)}"/></clipPath></defs>`;
  // Altın: arkada düz ışın patlaması
  if (b.tier === 3) {
    out += `<g opacity=".9">${Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180, a2 = ((i * 30 + 12) * Math.PI) / 180; return `<path d="M${C} ${CY} L${C + 140 * Math.cos(a)} ${CY + 140 * Math.sin(a)} L${C + 140 * Math.cos(a2)} ${CY + 140 * Math.sin(a2)} Z" fill="#FFE08A"/>`; }).join("")}</g>`;
    out += [[22, 40, 9], [214, 52, 7], [26, 190, 6], [210, 196, 9]].map(([x, y, r]) => `<path d="${starPath(x, y, r)}" fill="#F7B928"/>`).join("");
  }
  if (isSport) out += `<path d="M80 -2 H112 L132 50 L104 60 Z" fill="${sportColor}"/><path d="M160 -2 H128 L108 50 L136 60 Z" fill="#1F2121" opacity=".25"/><path d="M160 -2 H128 L108 50 L136 60 Z" fill="${sportColor}" opacity=".8"/>`;
  // Düz gölge + beyaz kesim kenarı
  out += `<g transform="translate(0 7)"><path d="${shape(-6)}" fill="#114956" opacity=".16"/></g>`;
  out += `<path d="${shape(-6)}" fill="#ffffff"/>`;
  out += `<path d="${shape(0)}" fill="${T.ring}"/>`;
  out += `<g clip-path="url(#${id}c)">${scene}</g>`;
  const gy = conf.shape === "dome" ? 150 : conf.shape === "medal" ? CY + 14 : conf.shape === "pennant" ? 98 : conf.shape === "star" ? CY + 14 : conf.shape === "house" ? 162 : CY;
  if (!conf.glyphOff) {
    const plate = isSport || ["cok-yonlu", "organizator", "kendini-tanit", "gezgin"].includes(f.key);
    if (plate) out += circ(C, gy, 40, isSport ? sportColor : f.key === "organizator" ? "#114956" : f.key === "kendini-tanit" ? "#457B9D" : f.key === "gezgin" ? "#4E8B5A" : "#1F2121", `stroke="#fff" stroke-width="5"`);
    const ink = plate ? "#ffffff" : (conf.ink || "#ffffff");
    out += heroGlyph(glyph, plate ? 54 : 84, C, gy, ink);
  }
  // Alt hap: sayı ya da yıldız
  const py = conf.shape === "pennant" || conf.shape === "dome" ? 214 : 222;
  if (b.tier === "special") {
    out += `<rect x="${C - 26}" y="${py - 15}" width="52" height="30" rx="15" fill="#F4F818" stroke="#ffffff" stroke-width="4"/>`;
    out += `<path d="${starPath(C, py, 9)}" fill="#114956"/>`;
  } else {
    const txt = String(b.need), w = 30 + txt.length * 12;
    out += `<rect x="${C - w / 2}" y="${py - 17}" width="${w}" height="34" rx="17" fill="${T.pill}" stroke="#ffffff" stroke-width="4"/>`;
    out += `<text x="${C}" y="${py + 7.5}" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="22" font-weight="800" fill="${b.tier === 1 ? "#ffffff" : T.ink}">${txt}</text>`;
  }
  return out + `</svg>`;
}

// Kod → SVG (sayfa, paylaşım kartı ve sunucudaki PNG aynı çizimi kullanır). Oran 252×262.
export function badgeSvgByCode(code, uid, size) {
  return badgeSvgFlat(code, uid || code, size);
}
