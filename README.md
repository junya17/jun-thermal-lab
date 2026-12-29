# jun-thermal-lab

Residential building physics simulator — 住宅温熱環境研究室。

A mobile-friendly, dependency-free web application for exploring insulation, heat transfer, airtightness, condensation, solar gains and sensible HVAC loads. Built to connect practical carpentry with building physics and software engineering.

## Features / 機能

- Multi-layer wall editor: thickness, thermal conductivity (λ), vapor diffusion resistance (μ), R and U values
- Parallel-path timber thermal bridge approximation; linear thermal bridges (ψ)
- Approximate whole-envelope UA and heat-loss breakdown
- Airtightness C-value from equivalent leakage area; ventilation heat loss
- Dew point, surface condensation and steady-state vapor diffusion risk in the insulation path
- Temperature and vapor pressure charts; schematic rotatable 3D house
- Solar gain, simplified heating/cooling sensible load and electricity cost
- Local storage, specification comparison, versioned JSON import/export
- Editable example material properties and a formula/reference/test page

## Run locally

Requires Python 3 to serve the static files, or use any static web server.

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000 in your browser. No API key, installation, or backend required.

## Tests

Requires Node.js 18 or later.

```sh
node test.mjs
```

16 assertions cover thermal resistance, U/UA, airtightness, ventilation, solar gain, heating and cooling, cost, dew point and edge cases. Browser-based demonstration tests are also available in the calculation reference section.

## Structure

- `dist/model.mjs`: calculation functions and illustrative materials
- `dist/app.mjs`: interface, charts, local persistence and JSON exchange
- `dist/index.html`, `dist/style.css`: responsive UI
- `test.mjs`: automated calculation tests

## Limitations / 注意事項

This is an educational engineering prototype, not an official Japanese energy-code compliance tool. Material values and initial inputs are illustrative assumptions, not certified manufacturer or field-measurement data. Verify actual specifications independently. The simplified steady-state, one-dimensional model does not account for transient moisture, rain, air leakage transport, ground heat transfer, equipment part-load or latent cooling loads. The 3D display is schematic, not a geometry-based thermal model. Data remain in the current browser; cloud sync and direct jun-field-desk integration are not implemented. JSON schema `jun-thermal-lab/v1` is intended for future interoperability.

## References

- [MLIT: residential envelope input guide](https://house.lowenergy.mlit.go.jp/dictionary/envelope)
- [Building Research Institute: envelope performance calculation, 2020 version](https://www.kenken.go.jp/becc/documents/house/3-2_200306_v05_PVer0201_rireki.pdf)

## Related project

[jun-field-desk](https://github.com/junya17/jun-field-desk) — field calculation tools for carpenters. Future integration is planned.
