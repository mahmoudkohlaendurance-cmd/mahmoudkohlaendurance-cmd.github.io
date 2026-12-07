# Mahmoud Kohla: Asset Integrity and FFS Portal (v2 with 8 Interactive Calculators & LinkedIn Auto-Sync)

Static bilingual (`EN / العربية`) engineering website featuring:
1. **API 653 Tank Bottom MRT Calculator** (`#calculator`)
2. **API 653 Annex B Tank Bottom Settlement Calculator** (`#settlement`)
3. **Hydrogen Bake-Out & AWS D10.10 Local Heating Calculator v2** (`#bakeout`)
4. **API 579-1 (2021) Nozzle L_msd & Figure 4.13 Decision Flowchart** (`#lmsd`)
5. **API 579-1 (2021) Nozzle Annex 2C Area Replacement & MAWP Calculator** (`#nozzle`)
6. **Local PWHT & Thermal Gradient Calculator** (`#pwht`)
7. **API 579-1 (2021) Part 9 Option A FAD & Quantitative MPT Envelope Calculator** (`#fad`)
8. **API 579-1 (2021) FAD-Coupled Critical Depth (a_crit) & Crack Remaining Life Calculator** (`#cracklife`)
9. Auto-synced **LinkedIn Articles & Posts** publication feed (`#writing`)

Zero build step required: pure HTML5, CSS3, and ES6 JavaScript.

## Files

- `index.html`: Responsive, RTL/LTR-ready single-page portal with all 8 calculators (`#calculator`, `#settlement`, `#bakeout`, `#lmsd`, `#nozzle`, `#pwht`, `#fad`, `#cracklife`) and `#writing` LinkedIn Publications feed
- `styles.css`: Engineering slate/steel palette, responsive `.tool-switcher`, WCAG-compliant contrast, print styles, mobile and RTL layout
- `mrt_engine.js`: Exact 1-to-1 JavaScript port of `tank_bottom_mrt.py` (Browser and Node.js)
- `settlement_engine.js`: Exact 1-to-1 JavaScript port of `tank_bottom_settlement.py` (Browser and Node.js)
- `bakeout_engine.js`: Exact 1-to-1 JavaScript port of `hydrogen_bakeout.py` (Browser and Node.js)
- `lmsd_engine.js`: Exact 1-to-1 JavaScript port of `lmsd_flowchart.py` (Browser and Node.js)
- `nozzle_engine.js`: Exact 1-to-1 JavaScript port of `api579_nozzle_area.py` (Browser and Node.js)
- `pwht_engine.js`: Exact 1-to-1 JavaScript port of `local_pwht.py` (Browser and Node.js)
- `fad_engine.js`: Exact 1-to-1 JavaScript port of `fad_mpt.py` (Browser and Node.js)
- `cracklife_engine.js`: Exact 1-to-1 JavaScript port of `crack_life.py` (Browser and Node.js)
- `publications_data.js` & `publications.json`: Auto-generated from `LinkedIn Agent/posts/published_registry.json` (`status == "published"` only)
- `assets/publications/`: Clean public infographics copied during sync
- `app.js`: Bilingual (`EN / العربية`) portal controller, shared I18N dictionary, hash router, and MRT UI controller
- `settlement_app.js`: Bilingual Annex B Settlement UI controller (B.2.1, B.3.2.1, B.3.3, B.3.4, and 9.11.1.1 d))
- `bakeout_app.js`: Bilingual Hydrogen Bake-Out UI controller (NACE SP0296 Para. 4.3, API RP 945, AWS D10.10 Sec. 6.1.3 / Table 6.5, WRC 452, ASME PCC-2 Art. 210-5.2)
- `lmsd_app.js`: Dedicated 2-Gate L_msd & Figure 4.13 live SVG flowchart UI controller (`#lmsd`) with 1-click jump to `#nozzle`
- `nozzle_app.js`: Bilingual API 579-1 Nozzle Annex 2C UI controller (Para. 5.4.2.2, Fig. 4.13, Para. 4.4.3.3, Para. 2C.3.4 Eqs. 2C.91-2C.138, Iterative MAWP, Para. 2C.5.7)
- `pwht_app.js`: Bilingual Local PWHT & Thermal Gradient UI controller (3-Tier Code Hierarchy + 316L-Clad Field Practice 50 to 60 C/hr alongside API RP 934-H-2022 Para. 8.2, AWS D10.10-2021, NB-23 Sec. 2.5.2.c.4)
- `fad_app.js`: Bilingual Part 9 Option A FAD & Quantitative MPT Envelope UI controller (Eq. 9.22, Table 9.3 Phi, Annex 9F Eq. 9F.44 T_floor / T_MPT, PWHT sensitivity, Para. 9.5 K_IH screen)
- `cracklife_app.js`: Bilingual FAD-Coupled Critical Depth (`a_crit`) & Crack Remaining Life UI controller (Bisection on `[0.05 mm, 0.8*t]`, Annex 9F Tables 9F.4M/9F.6M Paris fatigue, `da/dt`, combined growth, Para. 2.5.1 interval)
- `publications_app.js`: Dynamic filterable renderer (`All / Articles / Posts`) for `window.KOHLA_PUBLICATIONS` and `publications.json`

## Sync LinkedIn Publications & Verify Locally

From the Website folder:

```powershell
.\tools\sync_and_verify.ps1
```

Or open locally:

```powershell
python -m http.server 8080 --directory site_v2_settlement
```

Then open `http://localhost:8080` in your browser (`#calculator`, `#settlement`, `#bakeout`, `#lmsd`, `#nozzle`, `#pwht`, `#fad`, `#cracklife`, or `#writing`).
