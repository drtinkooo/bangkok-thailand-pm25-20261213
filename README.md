# Bangkok & Thailand PM2.5 Web Map — 13 Dec 2026, 08:00

Interactive Leaflet web map of PM2.5 (µg/m³) from the GISTDA "เช็คฝุ่น" report: the 14 highest-ranked provinces and all 50 Bangkok districts.

**Live:** https://drtinkooo.github.io/bangkok-thailand-pm25-20261213/

## Data
- PM2.5 values transcribed from the app screenshots (provinces without a reported value are shown grey).
- Boundaries: [OpenGISData-Thailand](https://github.com/chingchai/OpenGISData-Thailand) (CC BY 4.0).
- Basemap © OpenStreetMap contributors.

## Run locally
Open `index.html`, or serve the folder with any static server. Static site only; no build step is needed for deployment.

`build.js` rebuilds `data/pm25-data.js` (put `provinces.geojson` and `districts.geojson` from the repo above in `data/` as `provinces_raw.geojson` / `districts_raw.geojson`, then run `node build.js`).
