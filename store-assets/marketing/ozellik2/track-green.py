# Yeşil ekranlı telefon klibinde ekranın dört köşesini kare kare bulur (6.12.2026, özellik serisi 2).
# Kullanım: python track-green.py <klip.mp4> <köşeler.json>
# Köşe: dışbükey zarfta x+y / x-y uç noktaları (yuvarlak köşe payı compose tarafında büyütülerek kapanır), zamanda yumuşatılır.
import sys, json, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(src)
pts = []
while True:
    ok, fr = cap.read()
    if not ok: break
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
    m = cv2.inRange(hsv, (40, 90, 90), (85, 255, 255))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea).reshape(-1, 2).astype(float)
    s, d = c.sum(1), c[:, 0] - c[:, 1]
    tl, br, tr, bl = c[s.argmin()], c[s.argmax()], c[d.argmax()], c[d.argmin()]
    # yuvarlak köşeyi telafi: kenar doğrularını uzat (her kenara en yakın kontur noktalarıyla doğru uydur)
    quad = np.array([tl, tr, br, bl])
    lines = []
    for i in range(4):
        a, b = quad[i], quad[(i + 1) % 4]
        ab = b - a; L = np.linalg.norm(ab); n = np.array([-ab[1], ab[0]]) / L
        t = ((c - a) @ ab) / L / L
        dist = np.abs((c - a) @ n)
        sel = c[(t > 0.15) & (t < 0.85) & (dist < 12)]
        vx, vy, x0, y0 = cv2.fitLine(sel.astype(np.float32), cv2.DIST_L2, 0, 0.01, 0.01).ravel()
        lines.append((np.array([x0, y0]), np.array([vx, vy])))
    def inter(l1, l2):
        p, r = l1; q, s_ = l2
        A = np.array([r, -s_]).T; t = np.linalg.solve(A, q - p); return p + t[0] * r
    corners = [inter(lines[(i - 1) % 4], lines[i]) for i in range(4)]  # tl, tr, br, bl
    pts.append([[float(x), float(y)] for x, y in corners])
P = np.array(pts)
K = 5  # hareketli ortalama (kare)
sm = np.copy(P)
for i in range(len(P)):
    a, b = max(0, i - K // 2), min(len(P), i + K // 2 + 1)
    sm[i] = P[a:b].mean(0)
json.dump({"fps": cap.get(cv2.CAP_PROP_FPS), "corners": sm.round(2).tolist()}, open(out, "w"))
print(len(P), "kare;", "ilk", sm[0].round(1).tolist())
