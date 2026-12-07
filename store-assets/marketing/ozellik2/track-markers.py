# Yeşil ekrandaki beyaz takip işaretlerinden (artı) ekran köşelerini kare kare bulur (7.12.2026, özellik serisi 2).
# Melih: "mockup videoda hâlâ titreme var". Kenar doğrusu uydurma (track-green.py) her karede 1–2 px oynuyordu;
# işaretlerin ağırlık merkezi alt-piksel kararlı. Her kare için referans kareye göre homografi (5 işaret) bulunur,
# referans köşeler (kenar uydurmanın homografiyle referansa taşınmış medyanı) bu homografiyle taşınır.
# Kullanım: python track-markers.py <klip.mp4> <köşeler.json>   (çıktı compose-phone.py ile aynı biçim)
import sys, json, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
import os
MARK_SAT = int(os.environ.get("MARK_SAT", "0")); MAX_AREA = int(os.environ.get("MAX_AREA", "2000"))

def edge_corners(c):
    s, d = c.sum(1), c[:, 0] - c[:, 1]
    quad = np.array([c[s.argmin()], c[d.argmax()], c[s.argmax()], c[d.argmin()]])
    lines = []
    for i in range(4):
        a, b = quad[i], quad[(i + 1) % 4]; ab = b - a; L = np.linalg.norm(ab); n = np.array([-ab[1], ab[0]]) / L
        t = ((c - a) @ ab) / L / L; dist = np.abs((c - a) @ n)
        sel = c[(t > 0.15) & (t < 0.85) & (dist < 12)]
        vx, vy, x0, y0 = cv2.fitLine(sel.astype(np.float32), cv2.DIST_L2, 0, 0.01, 0.01).ravel()
        lines.append((np.array([x0, y0]), np.array([vx, vy])))
    def inter(l1, l2):
        p, r = l1; q, s_ = l2; t = np.linalg.solve(np.array([r, -s_]).T, q - p); return p + t[0] * r
    return np.array([inter(lines[(i - 1) % 4], lines[i]) for i in range(4)])

cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS)
marks, edges = [], []
while True:
    ok, fr = cap.read()
    if not ok: break
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
    g = cv2.inRange(hsv, (40, 120, 120), (85, 255, 255))
    cs, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)
    edges.append(edge_corners(c.reshape(-1, 2).astype(float)))
    inside = np.zeros(g.shape, np.uint8); cv2.drawContours(inside, [c], -1, 255, -1)
    inside = cv2.erode(inside, np.ones((9, 9), np.uint8))
    # işaret: ekranın içinde yeşil olmayan, parlak bölge; ağırlık merkezi parlaklıkla ağırlıklı (alt-piksel)
    # MARK_SAT: işaretler yarı saydam (açık yeşil) ise yeşil aralığında kalır; doygunluğu bu eşiğin altı işaret sayılır
    # (Duvar klibi, AlpakaVideo). Yoksa beyaz işaret: yeşil olmayan bölge.
    w = cv2.bitwise_and(((hsv[..., 1] < MARK_SAT) * 255).astype(np.uint8) if MARK_SAT else cv2.bitwise_not(g), inside)
    n, lab, st, cen = cv2.connectedComponentsWithStats(w)
    v = hsv[..., 2].astype(np.float32); pts = []
    for k in range(1, n):
        if not (40 <= st[k, cv2.CC_STAT_AREA] <= MAX_AREA): continue
        x, y, ww, hh = st[k, :4]
        if not MARK_SAT and fr[y:y + hh, x:x + ww].mean() < 120: continue  # kamera deliği (koyu) değil
        m = (lab[y:y + hh, x:x + ww] == k).astype(np.float32) * v[y:y + hh, x:x + ww]
        ys, xs = np.mgrid[y:y + hh, x:x + ww]; pts.append([(xs * m).sum() / m.sum(), (ys * m).sum() / m.sum()])
    marks.append(np.array(pts))

# işaretleri ilk kareye göre sırala (en yakın komşu, kareden kareye)
ref = marks[0]; R = len(ref); assert R >= 4, f"ilk karede {R} işaret"
tracked = [ref]; prev = ref
for m in marks[1:]:
    cur = np.full_like(prev, np.nan)
    for i, p in enumerate(prev):
        if len(m) == 0: break
        d = np.linalg.norm(m - p, axis=1); j = d.argmin()
        if d[j] < 40: cur[i] = m[j]
    prev = np.where(np.isnan(cur), prev, cur); tracked.append(cur)

Hs = []
for t in tracked:
    ok = ~np.isnan(t[:, 0])
    H, _ = cv2.findHomography(ref[ok].astype(np.float32), t[ok].astype(np.float32), 0) if ok.sum() >= 4 else (None, None)
    Hs.append(H if H is not None else Hs[-1])
# referans köşeler: her karenin kenar köşelerini referansa geri taşı, medyan al
back = [cv2.perspectiveTransform(e[None].astype(np.float32), np.linalg.inv(H))[0] for e, H in zip(edges, Hs)]
refc = np.median(np.array(back), 0)
corners = [cv2.perspectiveTransform(refc[None].astype(np.float32), H)[0] for H in Hs]
miss = sum(int(np.isnan(t[:, 0]).sum()) for t in tracked)
json.dump({"fps": fps, "corners": np.array(corners).round(3).tolist()}, open(out, "w"))
print(len(corners), "kare;", R, "işaret; kayıp işaret-kare", miss)
