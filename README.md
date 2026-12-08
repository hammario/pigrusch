# Grisrusch

Ett gratis 2D-webbspel i stil med Chrome Dino där du styr en springande gris. Hoppa över hinder, ducka för fåglar, undvik lergropar och samla äpplen och gyllene tryfflar.

**Spela:** https://hammario.github.io/pigrusch/

## Funktioner

- Sex banor: Bondgården, Skogen, Staden, Öknen, Regnskogen och bonusbanan Antarktis, med egna färger, bakgrunder och hinder
- Köp Regnskogen för 400 kr; den har stenar, kort bambu och tropiska fåglar
- Lås upp Antarktis genom att få över 5 000 poäng på var och en av de fem vanliga banorna; bonusbanan kan inte köpas
- Samla kronor: äpplen ger 2 kr och tryfflar 10 kr
- Köp och välj grisar: lerig gris (300 kr), vildsvin (500 kr), ullsvin (1 000 kr) och penselsvin (1 400 kr)
- Lås upp Skogen (500 kr), Staden (1 000 kr) och Öknen (1 500 kr); Skogen och Staden har högre fart
- Variabel hopphöjd, ducka och snabbdyk, hastighet som ökar gradvis
- Dag/natt-cykel var 400:e poäng
- Partikeleffekter, svävande poängtexter och syntetiserat retroljud (Web Audio API)
- Separat rekord per bana (localStorage med fallback)
- Fungerar på dator och mobil (touch, stående och liggande läge)

## Styrning

| | Dator | Mobil |
|---|---|---|
| Hoppa | Mellanslag / ↑ / W (håll = högre) | Håll höger halva |
| Ducka / snabbdyk | ↓ / S | Håll vänster halva eller svep nedåt |
| Paus | P | Pausknappen |
| Välj bana | 1–6 i menyn | Tryck på banan |

## Teknik

Spelet är uppdelat i `index.html` (sidstruktur), `styles.css` (utseende) och `game.js` (spel och styrning). Byggs utan beroenden. Öppna `index.html` direkt i webbläsaren eller servera mappen statiskt.

## Publicera med GitHub Pages

1. Pusha till `main`.
2. Gå till **Settings → Pages** i repot.
3. Välj **Deploy from a branch**, branch `main`, mapp `/ (root)`, och spara.
4. Efter någon minut ligger spelet på https://hammario.github.io/pigrusch/.

## Få spelet på Google

1. Lägg till `https://hammario.github.io/pigrusch/` som URL-prefix-egendom i [Google Search Console](https://search.google.com/search-console) och verifiera den med HTML-taggen (lägg in den i `<head>` i `index.html`).
2. Skicka in `https://hammario.github.io/pigrusch/sitemap.xml` under **Webbplatskartor**.
3. Använd **URL-inspektion → Begär indexering** för startsidan.

`index.html` har redan meta description, canonical, Open Graph/Twitter-taggar (med `og-image.png`) och strukturerad data (`VideoGame`, JSON-LD). Byter du till egen domän: uppdatera URL:erna i `index.html` och `sitemap.xml`.
