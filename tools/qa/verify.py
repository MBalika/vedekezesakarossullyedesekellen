"""A widgetek alapértékeinek független újraszámolása (nem az app kódja) – a kiírt számoknak ezekkel kell egyezniük."""
from math import tan, radians, sqrt, log10
print('talajcsere: σ1 =', 260 / 1.0, 'kPa; B+2v·tgϑ =', round(1 + 2 * .6 * tan(radians(35)), 2), 'm; σ2 =', round(260 / (1 + 2 * .6 * tan(radians(35))) + 20 * .6), 'kPa; kiszélesítés =', round(.6 * tan(radians(35)), 2), 'm')
a = .907 * (.8 / 2) ** 2; print('kavicscölöp: a_s =', round(a * 100, 1), '%; s/s0 =', round(100 / (1 + a * 2.5)), '%; De =', 1.05 * 2, 'm')
print('dinamikus tömörítés: d =', round(.5 * sqrt(15 * 12), 1), 'm; E =', round(15 * 9.81 * 12 / 1000, 1), 'MJ; 40 t, 40 m: d =', .5 * sqrt(1600), 'm')
print('pince (6 szint + 1 pince): q =', 12 * 7 + 15, 'kPa; γ·D =', round(19 * 3.8), 'kPa; kompenzáltság =', round(19 * 3.8 / 99 * 100), '%')
f = 6 / 2.2 * 1000; print('előterhelés: s =', round(f * .45 * log10(140 / 60)), 'mm; előterhelés alatt', round(f * .45 * log10(160 / 60)), 'mm; utána', round(f * .06 * log10(140 / 60)), 'mm')
print('tömegstabilizáció: V =', 1500 * 3, 'm³;', round(4500 / .65 / 60), 'óra ≈', round(4500 / .65 / 60 / 8, 1), 'műszak; kötőanyag', 4500 * 100 / 1000, 't')
W = 2 * 2 * (.6 * 25 + .4 * 20); q = (1200 + W) / 4; qn = q - 18; print('3D szimulátor (A profil, Jáky): W =', W, 'kN; q =', q, 'kPa; q0 =', qn, 'kPa; s =', round(qn * 2 / 2 / 3.0, 1), 'mm')
# A/B ábra (Jáky, sávalap, Q = 210 kN/m állandó): σ0 = Q/B, m0 = 2B; a feszültségábra területe minden mélységben Q; süllyedés Es = 4 / 25 MPa-val
def ab(B, Q=210.0, H1=3.0, n=4000):
    m0, s0 = 2 * B, Q / B
    def area(z):   # ∫σz dx z mélységben (B szélességen σz, kétoldalt ξ-n lineárisan zérusig)
        sz, xi = s0 * (m0 - z) / m0, B * z / (m0 - z); X = B / 2 + xi
        f = lambda x: sz if abs(x) <= B / 2 else sz * (1 - (abs(x) - B / 2) / xi)
        return sum(f(-X + 2 * X * (i + .5) / n) for i in range(n)) * 2 * X / n
    st = lambda E1, E2: 1000 * sum(s0 * (1 - z / m0) / (E1 if z < H1 else E2) * m0 / n for z in [m0 * (i + .5) / n for i in range(n)])
    return round(s0, 1), m0, [round(area(z), 1) for z in (0, .5 * m0, .9 * m0)], round(s0 * m0 / 2, 1), round(st(4000, 25000), 1), round(st(25000, 4000), 1)
for B in (1.0, 1.4, 2.0, 3.0): print('A/B (Jáky) B =', B, 'm: σ0, m0, ∫σz dx, σ0·m0/2, sA (mm), sB (mm) =', ab(B))
