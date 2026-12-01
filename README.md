# DeinDish

Teilt euer Essen, nur zu zweit. DeinDish ist eine private Web-App (PWA) für genau zwei Personen, die an verschiedenen Orten wohnen und sich zeigen wollen, was sie gekocht oder gegessen haben. Eine KI (Google Gemini) erkennt das Gericht und schreibt ein Rezept zum Nachkochen dazu.

## Funktionen

- Paar-Verbindung per Einladungscode, danach geschlossen
- Gemeinsamer Feed mit Fotos, Reaktionen und Kommentaren
- KI-Rezept: Gericht, Beschreibung, Zutaten, Zubereitung
- Kochbuch: Gerichte merken und als „nachgekocht“ markieren
- Deutsch und Englisch umschaltbar
- Auf dem Handy installierbar, dunkles Design

## Stand

Version 0.2: echtes Backend mit **Supabase** (Login per E-Mail-Code, Datenbank, privater Fotospeicher, Live-Updates).
Der **Demo-Modus** mit Testdaten ist über „Demo ansehen“ weiterhin erreichbar.
KI-Rezepte: Die Supabase Edge Function `describe-dish` schickt das Foto an Google Gemini und speichert Gericht, Beschreibung, Zutaten und Zubereitung (Deutsch und Englisch) am Post.

## Supabase einrichten

1. Im Supabase-Projekt den **SQL Editor** öffnen, den Inhalt von `supabase/schema.sql` einfügen und ausführen.
2. **Authentication → URL Configuration:** Site URL `https://deindish.github.io`, dieselbe Adresse auch unter Redirect URLs eintragen.
3. **Authentication → Emails → Magic Link:** In der Vorlage `{{ .Token }}` ergänzen, damit der Anmeldecode in der E-Mail steht.
4. **Edge Functions:** Unter Secrets `GEMINI_API_KEY` hinterlegen. Die Funktion `describe-dish` wird per GitHub Action (`.github/workflows/deploy-functions.yml`) automatisch deployt, sobald sich ihr Code auf `main` ändert. Dafür braucht das Repository das Secret `SUPABASE_ACCESS_TOKEN`.
5. Project URL und Publishable Key stehen in `js/config.js`. Beide sind öffentlich gedacht, die Daten schützen die Zugriffsregeln in der Datenbank.

## Technik

- Vanilla JS (ES-Module), kein Build-Schritt
- GitHub Pages als Hosting
- Service Worker für Offline-Start
- Supabase-Client liegt gebündelt unter `js/vendor/supabase.js` (supabase-js 2.120.0)

## Lokal starten

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```
