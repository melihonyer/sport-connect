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

// ── Çizim (7 Aralık 2026, Melih onayladı; 3. tur, "MyWhoosh gibi"). Her rozet: ailenin silüetinde yüzeyli çerçeve,
// içinde TEK, iri, yüzeyli amblem (Envato ile üretildi, zemini temizlendi; public/badges/emb/<aile>.png, 320 px) ve
// amblemin renginin açık tonlarında halkalı zemin. Seviye çerçeveden: 1 düz, 2 gümüş, 3 altın + taç; altta kurdele
// ve eşik sayısı, tek seferlikte sarı yıldız. Kişi figürü, yıldız parıltısı, degrade dolgu YOK; ışık yalnız kenarda
// yumuşak hale. Oran 240×278 (viewBox 0 -34 240 278). Yeni aile → FAM'a satır + public/badges/emb/<key>.png + EMB_SIZE.
// Kaynak görseller images/stok/rozet-kaynak-<ad>-emblem.png (git'te yok).
const CX = 120, CY = 120, R = 104;
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const toHsl = (h) => { let [r, g, b] = hx(h).map((v) => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let hh = 0, ss = 0;
  if (mx !== mn) { const d = mx - mn; ss = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; } return [hh, ss, l]; };
const fromHsl = (h, s2, l) => { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s2, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return toHex([r, g, b].map((v) => (v + m) * 255)); };
const vivid = (h, ds = 0.18, dl = 0) => { const [a, b2, c] = toHsl(h); return fromHsl(a, Math.min(1, b2 + ds), Math.max(0, Math.min(1, c + dl))); };
const shift = (h, dh, l) => { const [a, b2] = toHsl(h); return fromHsl(a + dh, Math.min(1, b2 + 0.25), l); };
const lum = (h) => { const [r, g, b] = hx(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const ngon = (n, rot = -90, r = 1, sy = 1) => Array.from({ length: n }, (_, i) => { const a = ((rot + (360 / n) * i) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a) * sy]; });
const star = (n, r1, r2, rot = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = ((rot + (180 / n) * i) * Math.PI) / 180, r = i % 2 ? r2 : r1; return [r * Math.cos(a), r * Math.sin(a)]; });

// Silüetler: nokta listesi (merkez 0,0; ~[-1,1]) + ikon yedeği için gy/gs.
const SHAPES = {
  hex: { pts: ngon(6), gs: 1 },
  hexWide: { pts: ngon(6, 0, 1, 0.9), gs: 0.95 },
  oct: { pts: ngon(8, -67.5), gs: 1.02 },
  round: { pts: ngon(16, -90, 0.96), gs: 1 },
  deca: { pts: ngon(10, -90, 0.97), gs: 1 },
  pent: { pts: ngon(5, -90, 1.02).map(([x, y]) => [x, y + 0.08]), gy: 0.12, gs: 0.85 },
  diamond: { pts: [[0, -1.04], [0.92, 0], [0, 1.04], [-0.92, 0]], gs: 0.8 },
  kite: { pts: [[0, -1.05], [0.78, -0.25], [0.5, 0.62], [0, 1.02], [-0.5, 0.62], [-0.78, -0.25]], gy: -0.06, gs: 0.82 },
  square: { pts: [[-0.62, -0.88], [0.62, -0.88], [0.88, -0.62], [0.88, 0.62], [0.62, 0.88], [-0.62, 0.88], [-0.88, 0.62], [-0.88, -0.62]], gs: 1 },
  card: { pts: [[-0.5, -0.98], [0.5, -0.98], [0.74, -0.74], [0.74, 0.74], [0.5, 0.98], [-0.5, 0.98], [-0.74, 0.74], [-0.74, -0.74]], gs: 0.9 },
  shield: { pts: [[0, -0.98], [0.86, -0.7], [0.86, 0.1], [0.5, 0.68], [0, 1.02], [-0.5, 0.68], [-0.86, 0.1], [-0.86, -0.7]], gy: -0.04, gs: 0.95 },
  crest: { pts: [[-0.86, -0.92], [-0.3, -0.72], [0, -1.0], [0.3, -0.72], [0.86, -0.92], [0.86, 0.12], [0.45, 0.7], [0, 1.0], [-0.45, 0.7], [-0.86, 0.12]], gy: -0.02, gs: 0.92 },
  banner: { pts: [[-0.8, -0.96], [0.8, -0.96], [0.8, 0.66], [0, 1.02], [-0.8, 0.66]], gy: -0.1, gs: 0.95 },
  house: { pts: [[0, -1.0], [0.9, -0.32], [0.9, 0.92], [-0.9, 0.92], [-0.9, -0.32]], gy: 0.14, gs: 0.92 },
  dome: { pts: [...ngon(10, 180, 0.98).filter(([, y]) => y <= 0.01).sort((a, b) => a[0] - b[0]).map(([x, y]) => [x, y + 0.3]).reverse(), [-0.98, 0.9], [0.98, 0.9]].reverse(), gy: 0.12, gs: 0.88 },
  sun: { pts: star(12, 1.04, 0.88), gs: 0.92 },
  burst8: { pts: star(8, 1.06, 0.8, -90), gs: 0.85 },
  arch: { pts: [[-0.84, 0.92], [0.84, 0.92], [0.84, -0.12], ...Array.from({ length: 11 }, (_, i) => { const a = (-(i + 1) * 180 / 12) * Math.PI / 180; return [0.84 * Math.cos(a), -0.12 + 0.84 * Math.sin(a)]; }), [-0.84, -0.12]] },
  pennant: { pts: [[-0.8, -0.96], [0.8, -0.96], [0.8, 0.94], [0, 0.62], [-0.8, 0.94]] },
  star5: { pts: star(5, 1.1, 0.56, -90).map(([x, y]) => [x, y + 0.08]), gy: 0.1, gs: 0.7 },
};
const chaikin = (pts, n = 3, q = 0.22) => { let P2 = pts; for (let k = 0; k < n; k++) { const out = []; for (let i = 0; i < P2.length; i++) { const a = P2[i], b = P2[(i + 1) % P2.length];
  out.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], [a[0] + (b[0] - a[0]) * (1 - q), a[1] + (b[1] - a[1]) * (1 - q)]); } P2 = out; } return P2; };
for (const k of Object.keys(SHAPES)) SHAPES[k].pts = chaikin(SHAPES[k].pts, SHAPES[k].pts.length > 14 ? 2 : 3, SHAPES[k].pts.length > 14 ? 0.25 : 0.12);

// aile → [silüet, ana renk, vurgu]
const FAM = {
  "ilk-adim": ["tri", "#FF7A1A", "#FFB547"], duzenli: ["square", "#00A499", "#14C8B8"], seri: ["shield", "#E11D48", "#FF6B3D"],
  erkenci: ["sun", "#F59E0B", "#FFD43B"], gezgin: ["hex", "#15803D", "#34C46A"], "cok-yonlu": ["oct", "#6D28D9", "#9D6BFF"],
  "takim-oyuncusu": ["crest", "#1D4ED8", "#3B82F6"], kurucu: ["banner", "#114956", "#F4F818"], organizator: ["burst8", "#BE185D", "#F0509A"],
  "ev-sahibi": ["house", "#C2410C", "#FB8A3C"], sohbetci: ["deca", "#0E7490", "#22C3E6"], davetci: ["kite", "#9F1239", "#F43F6B"],
  rotaci: ["diamond", "#4D7C0F", "#8CCB2A"], programci: ["pent", "#3730A3", "#6366F1"], "kendini-tanit": ["card", "#0369A1", "#38A9E8"],
  tempo: ["dome", "#7E22CE", "#D452F0"], kalabalik: ["hexWide", "#A21CAF", "#E45CF0"], oncu: ["star5", "#114956", "#00A499"],
};
const FRAME_SHAPE = { erkenci: "dome", gezgin: "round", oncu: "round", "ilk-adim": "arch", seri: "shield", kurucu: "pennant", organizator: "round" };
const SPORT_KEYS = BADGE_FAMILIES.filter((x) => x.sport).map((x) => x.key);
const SPORT_SHAPES = ["round", "oct", "shield", "deca", "hexWide", "square", "hex"];
// çerçeve üstü ince ayrıntı
const DETAIL = {
  oncu: ({ rm }) => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `<circle cx="${CX + rm * Math.cos(a)}" cy="${CY + rm * Math.sin(a)}" r="2.6" fill="#E9EEF0" opacity=".9"/>`; }).join(""),
  gezgin: ({ rOut, rIn }) => `<path d="M${CX} ${CY - rOut - 6} L${CX + 9} ${CY - rIn + 2} L${CX - 9} ${CY - rIn + 2} Z" fill="#FF4D5E"/><path d="M${CX} ${CY - rOut - 6} L${CX + 9} ${CY - rIn + 2} L${CX} ${CY - rIn + 2} Z" fill="#C21F43"/>`,
};

// Amblem görselleri: public/badges/emb/<aile anahtarı>.png — boyutları (yerleşim için; dosya değişirse güncellenir).
export const EMB_SIZE = {"ilk-adim":[320,302],"duzenli":[291,320],"seri":[259,320],"erkenci":[320,302],"gezgin":[320,305],"cok-yonlu":[320,289],"takim-oyuncusu":[320,280],"kurucu":[320,314],"organizator":[320,282],"ev-sahibi":[318,320],"sohbetci":[320,295],"davetci":[302,320],"rotaci":[320,283],"programci":[309,320],"kendini-tanit":[205,320],"tempo":[320,254],"kalabalik":[320,226],"oncu":[317,320],"sp-kosu":[320,162],"sp-bisiklet":[320,202],"sp-yuzme":[320,306],"sp-triatlon":[223,320],"sp-yuruyus":[320,227],"sp-trekking":[320,268],"sp-tenis":[320,298],"sp-padel":[320,309],"sp-basketbol":[277,320],"sp-voleybol":[320,301],"sp-futbol":[320,295],"sp-kano":[320,267],"sp-kurek":[320,318],"sp-crossfit":[320,307],"sp-pilates":[320,260],"sp-yoga":[320,289],"sp-canicross":[320,185],"sp-bikejoring":[320,183],"sp-dog-triatlon":[320,289]};
const EMB_DY = { "sp-kosu": 3, "sp-bisiklet": 3, kalabalik: 3, tempo: 3 };
export const EMB_VERSION = 1; // dosyalar değişince artır (tarayıcı önbelleği)
const embHrefDefault = (key) => `/badges/emb/${key}.png?v=${EMB_VERSION}`;

// Sahne: 0..100 kutusunda. back = pencereye kırpılan zemin (açık ton halkalar), pop = kırpılmayan amblem.
const bgRect = (fill) => `<path d="M-20 -20 L120 -20 L120 120 L-20 120 Z" fill="${fill}"/>`;
const circ = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
function emblemScene(key, color, href) {
  const sz = EMB_SIZE[key]; if (!sz) return null;
  const [iw, ih] = sz;
  let k = Math.min(96 / iw, 86 / ih); k = Math.min(k, Math.sqrt(6600 / (iw * ih))); // kare amblemler şişmesin
  const w = iw * k, h = ih * k, x = 50 - w / 2, y = 50 - h / 2 + (EMB_DY[key] || 1);
  return {
    back: bgRect(mix(color, "#ffffff", 0.94)) + circ(50, 52, 46, mix(color, "#ffffff", 0.87)) + circ(50, 52, 33, mix(color, "#ffffff", 0.78)),
    pop: `<image href="${href(key)}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"/>`,
  };
}

const TIER = { 1: null, 2: "#B9C3CC", 3: "#F2B51D", special: "#1B6B7A" };
const LIGHT = [-0.55, -0.83];
const P = (pts, s, dy = 0) => pts.map(([x, y]) => [CX + x * R * s, CY + y * R * s + dy]);
const path = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L") + " Z";
// düz halka: ana renk + ışığa bakan yarıda tek açık ton
function facetRing(pts, sOut, base, k, glow, id) {
  const d = 400, nx = -LIGHT[1], ny = LIGHT[0];
  const half = [[CX + nx * d, CY + ny * d], [CX + nx * d + LIGHT[0] * d, CY + ny * d + LIGHT[1] * d], [CX - nx * d + LIGHT[0] * d, CY - ny * d + LIGHT[1] * d], [CX - nx * d, CY - ny * d]];
  return `<path d="${path(P(pts, sOut))}" fill="${mix(base, "#0A1633", k * 0.25)}"/>` +
    `<clipPath id="${id}"><path d="${path(half.map(([x, y]) => [x - LIGHT[0] * 6, y - LIGHT[1] * 6]))}"/></clipPath>` +
    `<path d="${path(P(pts, sOut))}" fill="${mix(base, glow, k * 0.45)}" clip-path="url(#${id})"/>`;
}
function glyphSvg(g, size, cx, cy, color) {
  const x = cx - size / 2, y = cy - size / 2;
  if (g.type === "fill") return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 -960 960 960"><path d="${g.d}" fill="${color}"/></svg>`;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${g.svg}</svg>`;
}

// opts.embHref(key): amblem adresi. Sitede varsayılan /badges/emb/...; sunucu PNG üretirken data: URI verir
// (librsvg dış adres çekmez).
export function badgeSvgByCode(code, uid = code, size, opts = {}) {
  const b = BADGE_BY_CODE[code]; if (!b) return "";
  const f = b.family, g = BADGE_GLYPHS[f.glyph];
  const id = String(uid || code).replace(/[^a-z0-9]/gi, "");
  const [shapeKey, ring, core] = f.sport ? [SPORT_SHAPES[SPORT_KEYS.indexOf(f.key) % SPORT_SHAPES.length], mix(g.color, "#000000", 0.05), mix(g.color, "#ffffff", 0.1)] : FAM[f.key];
  const S = SHAPES[FRAME_SHAPE[f.key] || shapeKey] || SHAPES.hex, pts = S.pts, metal = TIER[b.tier];
  const ringV = vivid(ring, 0.15, -0.02), coreV = vivid(core, 0.2, 0.02), dark = mix(ringV, "#0A1633", 0.6);
  const glowA = shift(ringV, 45, 0.78), glowB = shift(coreV, -35, 0.8);
  const minY = Math.min(...pts.map((p) => p[1])), maxY = Math.max(...pts.map((p) => p[1]));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -34 240 278"${size ? ` width="${size}" height="${Math.round(size * 278 / 240)}"` : ""}>`;
  const outS = metal ? 1 : 0.94;
  if (b.tier === 3) { // taç: üç uç + top, sol yarı açık / sağ yarı koyu
    const ty = CY + minY * R * outS - 6, cw = 44, ch = 30;
    const C = [[CX - cw, ty], [CX - cw - 6, ty - ch], [CX - cw / 2, ty - ch * 0.45], [CX, ty - ch - 8], [CX + cw / 2, ty - ch * 0.45], [CX + cw + 6, ty - ch], [CX + cw, ty]];
    s += `<path d="${path(C)}" fill="#C9962A"/><path d="${path([...C.slice(0, 4), [CX, ty]])}" fill="#F2C94C"/>`;
    s += `<path d="${path([[CX - cw, ty], [CX + cw, ty], [CX + cw, ty - 7], [CX - cw, ty - 7]])}" fill="#A87A1C"/>`;
    for (const [x, y] of [C[1], C[3], C[5]]) s += `<circle cx="${x}" cy="${y}" r="6.5" fill="${x <= CX ? "#F7D774" : "#D9A93A"}"/>`;
    s += `<path d="M${CX - cw + 6} ${ty - 12} L${CX - 18} ${ty - 22}" stroke="#FFF6C2" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
  }
  const RIB = (() => { // kurdele: uçlar arkada, gövde önde
    const by = Math.min(CY + maxY * R * outS - 24, 200), hh = 16, sag = 11;
    const O = P(pts, outS); let xl = Infinity, xr = -Infinity;
    for (let i = 0; i < O.length; i++) { const A = O[i], B = O[(i + 1) % O.length];
      if ((A[1] - by) * (B[1] - by) <= 0 && A[1] !== B[1]) { const x = A[0] + (B[0] - A[0]) * (by - A[1]) / (B[1] - A[1]); xl = Math.min(xl, x); xr = Math.max(xr, x); } }
    const half = Math.max(58, Math.min(86, (xr - xl) / 2 + 12)); xl = CX - half; xr = CX + half;
    const band = (dy) => `M${xl} ${by - hh + dy} Q${CX} ${by - hh + 2 * sag + dy} ${xr} ${by - hh + dy} L${xr} ${by + hh + dy} Q${CX} ${by + hh + 2 * sag + dy} ${xl} ${by + hh + dy} Z`;
    let back = "", front = "";
    for (const sx of [-1, 1]) {
      const tail = sx < 0 ? "#643E87" : "#00A499", e0 = sx < 0 ? xl : xr, x0 = e0 - sx * 4, x1 = e0 + sx * 30, t = 12;
      back += `<path d="${path([[x0, by - hh + t], [x1, by - hh + t], [x1 - sx * 10, by + t], [x1, by + hh + t], [x0, by + hh + t]])}" fill="${tail}"/>`;
      back += `<path d="${path([[x0, by - hh + t], [x1, by - hh + t], [x1 - sx * 5, by - hh / 2 + t], [x0, by - hh / 2 + t]])}" fill="${mix(tail, "#ffffff", 0.22)}"/>`;
      back += `<path d="${path([[e0, by + hh], [x0, by + hh + t], [x0, by + hh]])}" fill="${mix(tail, "#0A1633", 0.5)}"/>`;
    }
    front += `<path d="${band(6)}" fill="#0A1633" opacity=".28"/>`;
    front += `<path d="${band(0)}" fill="${mix(ringV, "#0A1633", 0.38)}"/>`;
    front += `<path d="M${xl} ${by - hh} Q${CX} ${by - hh + 2 * sag} ${xr} ${by - hh} L${xr} ${by - hh + 9} Q${CX} ${by - hh + 9 + 2 * sag} ${xl} ${by - hh + 9} Z" fill="${mix(ringV, "#ffffff", 0.08)}"/>`;
    front += `<path d="M${xl + 6} ${by - hh + 2.5} Q${CX} ${by - hh + 2.5 + 2 * sag} ${xr - 6} ${by - hh + 2.5}" fill="none" stroke="#ffffff" stroke-width="1.6" opacity=".45"/>`;
    const txt = b.tier === "special" ? "" : String(b.need), ty = by + sag + 8.5;
    front += txt ? `<text x="${CX}" y="${ty}" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="25" font-style="italic" font-weight="800" fill="#ffffff">${txt}</text>`
      : `<path d="${path(star(5, 11, 4.8).map(([x, y]) => [CX + x, by + sag + y]))}" fill="#F4F818"/>`;
    return { back, front };
  })();
  s += RIB.back;
  s += `<path d="${path(P(pts, 1, 6))}" fill="#0B2E36" opacity=".14"/>`;
  let o;
  if (metal) { s += facetRing(pts, 1, metal, 0.75, b.tier === 3 ? "#FFF6C2" : "#FFFFFF", `m${id}`); o = 0.87; } else o = 0.94;
  s += `<path d="${path(P(pts, o))}" fill="${dark}"/>`;
  const scene = emblemScene(f.key, f.sport ? g.color : FAM[f.key][1], opts.embHref || embHrefDefault); let sceneT = "";
  const ri = scene ? 0.16 : 0.235, ci = scene ? 0.19 : 0.3;
  s += facetRing(pts, o - 0.035, ringV, 0.7, glowA, `r${id}`);
  s += `<path d="${path(P(pts, o - ri))}" fill="${b.tier === "special" ? "#F4F818" : glowB}"/>`;
  s += `<path d="${path(P(pts, o - ci + 0.03))}" fill="${dark}"/>`;
  if (DETAIL[f.key]) s += DETAIL[f.key]({ rm: R * (o - (0.035 + ri) / 2), rOut: R * (o - 0.035), rIn: R * (o - ri) });
  s += `<path d="${path(P(pts, o - ci))}" fill="${coreV}"/>`;
  s += `<clipPath id="g${id}"><path d="${path(P(pts, o - ci))}"/></clipPath><g clip-path="url(#g${id})">`;
  if (scene) { const C = P(pts, o - ci), xs = C.map((p) => p[0]), ys = C.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), sc = Math.min(w, h) / 100;
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    sceneT = `translate(${(cx - 50 * sc).toFixed(2)} ${(cy - 50 * sc).toFixed(2)}) scale(${sc.toFixed(4)})`;
    s += `<g transform="${sceneT}">${scene.back}</g>`;
  } else s += `<path d="${path(P(pts, o - ci).map(([x, y]) => [CX + (x - CX) * 0.62, CY + (y - CY) * 0.62]))}" fill="${glowB}" opacity=".16"/>`;
  s += `</g>`;
  if (scene) s += `<g transform="${sceneT}">${scene.pop}</g>`;
  else { // amblemi olmayan (yeni) aile: ikon yedeği
    const ink = lum(coreV) > 0.72 ? mix(ringV, "#0A1633", 0.45) : "#ffffff";
    const gs = (f.sport ? 80 : 72) * (S.gs || 1) * (o / 0.94), gy = CY + (S.gy || 0) * R * o;
    s += `<g transform="translate(2.5 3.5)" opacity=".28">${glyphSvg(g, gs, CX, gy, "#000000")}</g>` + glyphSvg(g, gs, CX, gy, ink);
  }
  { // ışık: ışığa bakan dış kenarda tek yumuşak çizgi + tek uzamış parlama + camda hafif yansıma
    const O = P(pts, outS), M = P(pts, outS - 0.05);
    const lit = M.map((p, i) => { const q = M[(i + 1) % M.length]; const nx = q[1] - p[1], ny = -(q[0] - p[0]); const l = Math.hypot(nx, ny) || 1; return (nx / l) * LIGHT[0] + (ny / l) * LIGHT[1] > 0.55; });
    let start = lit.findIndex((v, i) => v && !lit[(i - 1 + lit.length) % lit.length]); if (start < 0) start = 0;
    const run = []; for (let k = 0; k < M.length; k++) { const i = (start + k) % M.length; if (!lit[i]) break; run.push(M[i]); }
    s += `<filter id="b${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="b${id}s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1"/></filter>`;
    const d = run.length > 1 ? `M${run.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L")}` : "";
    if (d) s += `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".35" filter="url(#b${id})"/>` +
      `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".8" filter="url(#b${id}s)"/>`;
    const tl = O.reduce((a, p) => (p[0] + p[1] < a[0] + a[1] ? p : a)), hx2 = tl[0] + 9, hy2 = tl[1] + 9;
    s += `<ellipse cx="${hx2}" cy="${hy2}" rx="16" ry="4.5" transform="rotate(-45 ${hx2} ${hy2})" fill="#ffffff" opacity=".55" filter="url(#b${id})"/>` +
      `<ellipse cx="${hx2}" cy="${hy2}" rx="6" ry="1.8" transform="rotate(-45 ${hx2} ${hy2})" fill="#ffffff" opacity=".95" filter="url(#b${id}s)"/>`;
    const Ci = P(pts, o - ci - 0.04), lit2 = Ci.map(([x, y]) => ((x - CX) * LIGHT[0] + (y - CY) * LIGHT[1]) / R > 0.35);
    let st = lit2.findIndex((v, i) => v && !lit2[(i - 1 + lit2.length) % lit2.length]); if (st < 0) st = 0;
    const arc = []; for (let k = 0; k < Ci.length; k++) { const i = (st + k) % Ci.length; if (!lit2[i]) break; arc.push(Ci[i]); }
    if (arc.length > 1) s += `<path d="M${arc.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L")}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".22" filter="url(#b${id})"/>`;
  }
  s += RIB.front;
  return s + `</svg>`;
}
