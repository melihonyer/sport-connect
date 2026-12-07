# Ekran içeriği videosunu yeşil ekranlı telefon klibine oturtur (6.12.2026, özellik serisi 2).
# python compose-phone.py <klip.mp4> <köşeler.json> <ekran.mp4|.png> <çıktı.mp4> [hız=1.0] [kare_sayısı] [kapama_px] [dokunuş: kare,x,y]
# Klip hız katsayısıyla yavaşlatılır (çıktı 30 fps), içerik çıktı karesiyle eşlenir. Ekranın önünden geçen parmak
# yeşil maskeyle korunur (alfa = yeşil piksel). Ses yok; ses Remotion kurgusunda eklenir.
import sys, json, subprocess, cv2, numpy as np
clip, cj, scr, out = sys.argv[1:5]
speed = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
CLOSE = int(sys.argv[7]) if len(sys.argv) > 7 else 3
# dokunma halkası (kayıtta parmak yok): "kare,x,y" ekran içeriği koordinatında; perspektifle birlikte çarpılır
# geometrik ekran maskesi (7.12.2026, Melih: "ekran görüntüsü düzgün oturmamış" — yeşilden çıkarılan maske kenarda
# tırtıklı, köşede çerçeveye taşıyordu): içerik boyutunda yuvarlak köşeli dikdörtgen, aynı homografiyle çarpılır.
# ROUND = köşe yarıçapı / ekran genişliği; HOLE = kamera deliği (x, y, r) ekran genişliği oranında.
import os
OCCLUDE = os.environ.get("OCCLUDE") == "1"
ROUND = float(os.environ.get("ROUND", "0")); HOLE = [float(v) for v in os.environ["HOLE"].split(",")] if os.environ.get("HOLE") else None
TAP = [float(v) for v in sys.argv[8].split(",")] if len(sys.argv) > 8 else None
def tap(img, i):
    if not TAP: return img
    d = i - TAP[0]
    if d < -4 or d > 14: return img
    img = img.copy(); ov = img.copy(); x, y = int(TAP[1]), int(TAP[2]); R = img.shape[1] * 0.075
    if d <= 4:  # basılı parmak izi: dolgun yarı saydam daire
        a = min(1, (d + 4) / 4) * 0.55
        cv2.circle(ov, (x, y), int(R), (255, 255, 255), -1, cv2.LINE_AA); img = cv2.addWeighted(ov, a, img, 1 - a, 0)
    if d >= 0:  # dalga
        k = d / 14; a = (1 - k) * 0.9
        cv2.circle(ov, (x, y), int(R * (1 + 1.6 * k)), (255, 255, 255), max(2, int(R * 0.12)), cv2.LINE_AA); img = cv2.addWeighted(ov, a, img, 1 - a, 0)
    return img
C = json.load(open(cj)); corners = np.array(C["corners"]); cfps = C["fps"]
cap = cv2.VideoCapture(clip); frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
still = scr.endswith(".png") or scr.endswith(".jpg")
if still: simg = cv2.imread(scr)
else: sc = cv2.VideoCapture(scr)
N = int(sys.argv[6]) if len(sys.argv) > 6 else int(len(frames) / cfps * 30 / speed)
H, W = frames[0].shape[:2]
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
    "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
for i in range(N):
    t = i / 30 * speed * cfps; k = min(int(t), len(frames) - 1); k2 = min(k + 1, len(frames) - 1); a = t - int(t)
    # arka plan hangi kareyse köşeler de o karenin (7.12.2026: ara değer alınca ekran telefonun önünde yarım kare kayıp titriyordu)
    kk = k if a < 0.5 else k2
    bg = frames[kk]; q = corners[kk].copy()
    c0 = q.mean(0); q = c0 + (q - c0) * (1.004 if ROUND else 1.012)  # geometrik maskede kenardaki yeşil şeridi kapatacak kadar
    if still: s = simg
    else:
        ok, s = sc.read()
        if not ok: s = last
    last = s
    s = tap(s, i)
    h, w = s.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(q))
    warp = cv2.warpPerspective(s, M, (W, H), flags=cv2.INTER_LINEAR)
    if ROUND:
        SS = 4  # kenar yumuşaklığı için büyük çiz, küçült
        mk = np.zeros((h * SS // 2, w * SS // 2), np.uint8); r = int(ROUND * w * SS / 2); ww, hh = mk.shape[1], mk.shape[0]
        cv2.rectangle(mk, (r, 0), (ww - r, hh), 255, -1); cv2.rectangle(mk, (0, r), (ww, hh - r), 255, -1)
        for cx, cy in ((r, r), (ww - r, r), (r, hh - r), (ww - r, hh - r)): cv2.circle(mk, (cx, cy), r, 255, -1, cv2.LINE_AA)
        mk = cv2.resize(mk, (w, h), interpolation=cv2.INTER_AREA)
        if HOLE:
            sh = s.copy(); cv2.circle(sh, (int(HOLE[0] * w), int(HOLE[1] * h)), int(HOLE[2] * w), (8, 8, 8), -1, cv2.LINE_AA); warp = cv2.warpPerspective(sh, M, (W, H), flags=cv2.INTER_LINEAR)
        al = cv2.warpPerspective(mk, M, (W, H), flags=cv2.INTER_LINEAR).astype(np.float32)[..., None] / 255
        # kenarda kalan yeşil yansımayı bastır (G ≤ max(R, B) + 10), yalnız ekran çevresinde
        ring = cv2.dilate((al[..., 0] > 0.01).astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool)
        b2 = bg.astype(np.int16); lim = np.maximum(b2[..., 0], b2[..., 2]) + 10
        b2[..., 1] = np.where(ring, np.minimum(b2[..., 1], lim), b2[..., 1]); bgd = b2.astype(np.uint8)
        # maskenin hemen dışı (≈4 px) orijinalde yeşil yansımalı kenar: koyu, renksiz çerçeve rengine çek
        edge = cv2.dilate((al[..., 0] > 0.5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype(np.float32)
        edge = cv2.GaussianBlur(edge, (5, 5), 0)[..., None]
        gray = cv2.cvtColor(bgd, cv2.COLOR_BGR2GRAY)[..., None].astype(np.float32) * 0.55
        bgd = (bgd * (1 - edge) + gray * edge).astype(np.uint8)
        if OCCLUDE:
            # ekranın önündeki parmak (Duvar klibi, 7.12.2026): maske içinde yeşil OLMAYAN büyük bölge parmaktır, orijinal kalır.
            # Yarı saydam açık yeşil işaretler hâlâ yeşilimsi (G > R, B) → parmak sayılmaz; çerçeve kenarındaki ince koyu şerit
            # büyük bölge olmadığı için açmayla düşer.
            bi = bg.astype(np.int16); gn = bi[..., 1] - np.maximum(bi[..., 0], bi[..., 2])
            occ = ((gn < 25) & (al[..., 0] > 0.3)).astype(np.uint8)
            occ = cv2.morphologyEx(occ, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
            n_, lab_, st_, _ = cv2.connectedComponentsWithStats(occ)
            keep = np.zeros_like(occ)
            for j in range(1, n_):
                if st_[j, cv2.CC_STAT_AREA] > 1500: keep[lab_ == j] = 1
            # yumuşak kenar: parmağın çevresinde (maskenin biraz dışı dahil — yoksa kenar karartması parmağı çizgiyle keser)
            # yeşillik azaldıkça parmak; geçiş piksellerinin yeşil yansıması bastırılır
            region = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))).astype(np.float32)
            soft = (np.clip((45 - gn) / 35, 0, 1) * region)
            soft = cv2.GaussianBlur(soft, (3, 3), 0)[..., None]
            ds = bi.copy(); ds[..., 1] = np.where(region > 0, np.minimum(ds[..., 1], np.maximum(ds[..., 0], ds[..., 2]) + 4), ds[..., 1])
            al = al * (1 - soft)
            bgd = (bgd * (1 - soft) + ds.astype(np.uint8) * soft).astype(np.uint8)
        comp = (warp * al + bgd * (1 - al)).astype(np.uint8)
        ff.stdin.write(comp.tobytes()); continue
    hsv = cv2.cvtColor(bg, cv2.COLOR_BGR2HSV)
    g = cv2.inRange(hsv, (35, 60, 60), (90, 255, 255))
    poly = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(poly, q.astype(np.int32), 255)
    # ekrandaki beyaz takip işaretleri (artı) yeşil değil: maskeyi kapatarak doldur (7.12.2026, park klibi)
    g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (CLOSE, CLOSE)))
    g = cv2.bitwise_and(cv2.dilate(g, np.ones((3, 3), np.uint8)), poly)
    al = cv2.GaussianBlur(g, (5, 5), 0).astype(np.float32)[..., None] / 255
    # ekranda hafif cam yansıması: çok silik, yüzeyi düz renk olmaktan çıkarır
    comp = (warp * al + bg * (1 - al)).astype(np.uint8)
    ff.stdin.write(comp.tobytes())
ff.stdin.close(); ff.wait(); print("ok", N)
