# Anton Schadomsky — Entwicklerwebseite (`schadomsky.dev`)

Persönliche Portfolio- und Lebenslauf-Webseite mit Dark-/Lightmode, interaktivem Terminal- & A*-Pathfinding-Gimmick, druckbarem Lebenslauf und lokal eingebundenen Fonts (DSGVO-konform, keine externen Google-Fonts-Requests).

## Lokale Entwicklung

```bash
npm install
npm run dev
```

Produktions-Build erstellen:

```bash
npm run build
```

Alle statischen Dateien liegen danach im Ordner `dist/`.

## Deployment: GitHub Pages + IONOS DNS (`schadomsky.dev`)

Jeder Push auf `main` baut und veröffentlicht die Webseite automatisch über `.github/workflows/deploy.yml` auf **GitHub Pages**.

### DNS-Einträge bei IONOS

| Typ | Hostname | Wert |
|---|---|---|
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `anton-skrr.github.io` |
| `AAAA` *(optional)* | `@` | `2606:50c0:8000::153` |
| `AAAA` *(optional)* | `@` | `2606:50c0:8001::153` |
| `AAAA` *(optional)* | `@` | `2606:50c0:8002::153` |
| `AAAA` *(optional)* | `@` | `2606:50c0:8003::153` |

Vorhandene IONOS-Standard-`A`/`AAAA`-Einträge (Parking) für `@` vorher entfernen. Danach in GitHub unter **Settings → Pages** prüfen, dass `schadomsky.dev` aktiv und **Enforce HTTPS** angehakt ist.

## Datenschutz & Impressum anpassen

Die Daten für **Impressum** und **Datenschutz** befinden sich in `src/data/profile.ts` und `src/components/LegalModal.tsx`. Bei Bedarf kann unter `legalAddressNote` in `src/data/profile.ts` eine ladungsfähige Anschrift ergänzt werden.
