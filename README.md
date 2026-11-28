# KALYUG

Live air quality for regions around the world, with AQI, a 3D view of the air, a ZONE rating, and the pros and cons of breathing that air.

## Chosen Vertical
**Air quality and public health assistant.** The persona is a city resident, parent or traveller who needs a fast answer to "Is it safe to go outside in this region right now?" KALYUG turns raw pollution numbers into a plain ZONE name with advice.

## Approach and Logic
Context in: the selected region's live US AQI (0-500) from the Open-Meteo Air Quality API.
Decision out: one of five ZONES (logic in `src/aqi.js`, `classifyAqi`).

| AQI | ZONE | Meaning |
|---|---|---|
| 0-50 | HEALTHY ZONE | Air is good |
| 51-100 | GOOD ZONE | Air is all right |
| 101-150 | NORMAL ZONE | Neither good nor bad |
| 151-200 | BAD ZONE | A little bad |
| 201+ | HELL ZONE | Too bad, hazardous |

Each ZONE carries its own **pros** and **cons**, so advice changes with the air. The 3D view also depends on context: higher AQI gives more particles, faster and more turbulent movement, and a colour matching the ZONE. All region and ZONE names are shown in CAPITAL LETTERS (`formatName`).

## How It Works
1. On load, one API request fetches live data for all default regions (PATNA, DELHI, LONDON, TOKYO and more).
2. Each region card shows its AQI and ZONE. Click a card to select it.
3. The detail panel shows AQI, ZONE, summary, pros, cons, pollutant values (PM2.5, PM10, CO, NO2, O3, SO2) and the 3D air view.
4. Use "Add region" to search any place by name. Data refreshes every 10 minutes or on Refresh.

## Setup and Run
No install and no API key needed.
```
git clone <your-repo-url>
cd kalyug
npm start        # serves http://localhost:8000 (needs Python 3)
```
Or open the folder with any static server (the app uses ES modules, so `file://` will not work).

## Testing
Needs Node 18+ and no dependencies:
```
npm test
```
Tests cover ZONE boundaries, invalid input, name capitalisation, API parsing, error handling and search validation.

## Project Structure
```
index.html        page and layout
src/aqi.js        ZONE decision logic, pros and cons, 3D profile
src/api.js        Open-Meteo requests and parsing
src/regions.js    default regions
src/validate.js   search input validation
src/viz3d.js      Three.js 3D air view
src/main.js       UI wiring
tests/            unit tests
```

## Security
- No API keys or secrets; the data source is keyless.
- Search input is validated (letters, spaces and basic punctuation, 2-60 characters).
- API data is written with `textContent`, never `innerHTML`, which prevents HTML injection.
- A Content-Security-Policy limits scripts and network calls to the required hosts.

## Accessibility
- Semantic landmarks, labelled form field, skip link, visible keyboard focus.
- Status updates use `aria-live`; the 3D view has a text description and a fallback message.
- ZONE is shown in text, never by colour alone; light and dark themes; reduced-motion respected; 44px touch targets.

## Efficiency
- One batched request for all regions; auto-refresh every 10 minutes only.
- 3D cloud reuses one geometry and draws only as many particles as needed.

## Assumptions
- US AQI scale is used worldwide for consistency; national scales (such as India's CPCB) differ.
- Open-Meteo values are modelled estimates, not official station readings.
- ZONE advice is general guidance, not medical advice.
- Three.js r128 is loaded from cdnjs; without internet, live data and 3D will not load.
