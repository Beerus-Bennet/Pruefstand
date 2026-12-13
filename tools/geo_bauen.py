#!/usr/bin/env python3
"""Baut aus der offenen Standort-Datenbank „DB-IP IP to City Lite“ (CC BY 4.0, https://db-ip.com)
kleine Teildateien, aus denen die Admin-Ansicht den ungefähren Ort einer IP-Adresse nachschlägt.

Die Admin-Ansicht lädt zuerst index.json (erste Adresse jeder Teildatei) und dann nur die Teildatei,
in der eine Adresse liegt. So verlässt keine IP-Adresse den Browser, und es wird kein fremder Dienst gefragt.

Aufruf:  python3 tools/geo_bauen.py dbip-city-lite-2026-12.csv.gz ausgabe/ [Stand]
Eingabe: DB-IP-Lite-CSV (ip_start,ip_end,continent,country,stateprov,city,lat,lon)
         oder das Format von ip-location-db (start,end,country,state1,state2,city,postcode,lat,lon,tz).
Ausgabe: ausgabe/index.json  {"v4": [erste Adresse je Teildatei], "v6": [...], "stand": ...}
         ausgabe/v4/<n>.json, ausgabe/v6/<n>.json  {"s": [Startadressen], "i": [Ortsnummer oder -1], "l": [[Land, Region, Stadt], ...]}
         IPv4-Adressen als Zahl; IPv6 nur die oberen 64 Bit (Netzteil) als 16-stellige Hex-Zeichenkette.
"""
import csv, gzip, io, ipaddress, json, os, sys


def zeilen(pfad):
    with gzip.open(pfad, 'rt', encoding='utf-8', newline='') if pfad.endswith('.gz') else open(pfad, encoding='utf-8', newline='') as f:
        for z in csv.reader(f):
            if len(z) < 6:
                continue
            if len(z) >= 10:   # ip-location-db
                land, region, stadt = z[2], z[3], z[5]
            else:              # DB-IP Lite
                land, region, stadt = z[3], z[4], z[5]
            try:
                a, b = ipaddress.ip_address(z[0]), ipaddress.ip_address(z[1])
            except ValueError:
                continue
            yield a, b, (land, region, stadt)


PRO_DATEI = 4000   # Einträge je Teildatei (ca. 50–100 KB)


def bauen(pfad, ziel, stand):
    listen = {4: [], 6: []}   # version -> [(start, ort|None, ende)]
    for a, b, ort in zeilen(pfad):
        v = a.version
        if b.version != v:
            continue
        s, e = (int(a), int(b)) if v == 4 else (int(a) >> 64, int(b) >> 64)
        liste = listen[v]
        if liste and liste[-1][2] >= s:              # Überlappung (bei IPv6 durch Abschneiden auf 64 Bit)
            if liste[-1][2] >= e:
                continue
            s = liste[-1][2] + 1
        if liste and liste[-1][2] + 1 < s:
            liste.append((liste[-1][2] + 1, None, s - 1))   # Lücke ohne Ortsangabe
        if liste and liste[-1][1] == ort:
            liste[-1] = (liste[-1][0], ort, e)               # gleiche Nachbarbereiche zusammenfassen
        else:
            liste.append((s, ort, e))
    index = {}
    for v, liste in listen.items():
        liste.sort(key=lambda x: x[0])
        ordner = os.path.join(ziel, 'v%d' % v)
        os.makedirs(ordner, exist_ok=True)
        fmt = (lambda x: x) if v == 4 else (lambda x: format(x, '016x'))
        erste = []
        for n, ab in enumerate(range(0, len(liste), PRO_DATEI)):
            stueck = liste[ab:ab + PRO_DATEI]
            orte, nr, s_, i_ = [], {}, [], []
            for start, ort, _ in stueck:
                s_.append(fmt(start))
                if ort is None:
                    i_.append(-1)
                else:
                    if ort not in nr:
                        nr[ort] = len(orte); orte.append(list(ort))
                    i_.append(nr[ort])
            erste.append(fmt(stueck[0][0]))
            with open(os.path.join(ordner, '%d.json' % n), 'w', encoding='utf-8') as f:
                json.dump({'s': s_, 'i': i_, 'l': orte}, f, ensure_ascii=False, separators=(',', ':'))
        index['v%d' % v] = erste
        print('IPv%d: %d Bereiche, %d Teildateien' % (v, len(liste), len(erste)))
    with open(os.path.join(ziel, 'index.json'), 'w', encoding='utf-8') as f:
        json.dump(dict(index, quelle='DB-IP IP to City Lite', lizenz='CC BY 4.0', link='https://db-ip.com', stand=stand), f, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    bauen(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else '')
