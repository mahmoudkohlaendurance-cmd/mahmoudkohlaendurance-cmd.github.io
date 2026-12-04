# Mahmoud Kohla: Asset Integrity and FFS Portal (v2 with Annex B Settlement, H2 Bake-Out & LinkedIn Auto-Sync)

Static bilingual (`EN / العربية`) engineering website featuring the **API 653 Tank Bottom MRT Calculator**, the **API 653 Annex B Tank Bottom Settlement Calculator**, the **Hydrogen Bake-Out & AWS D10.10 Local Heating Calculator (v2)**, and an auto-synced **LinkedIn Articles & Posts** publication feed.

Zero build step required: pure HTML5, CSS3, and ES6 JavaScript.

## Files

- `index.html`: Responsive, RTL/LTR-ready single-page portal with MRT (`#calculator`), Annex B Settlement (`#settlement`), Hydrogen Bake-Out (`#bakeout`), and `#writing` LinkedIn Publications feed
- `styles.css`: Engineering slate/steel palette, WCAG-compliant contrast, print styles, mobile and RTL layout
- `mrt_engine.js`: Exact 1-to-1 JavaScript port of `tank_bottom_mrt.py` (Browser and Node.js)
- `settlement_engine.js`: Exact 1-to-1 JavaScript port of `tank_bottom_settlement.py` (Browser and Node.js)
- `bakeout_engine.js`: Exact 1-to-1 JavaScript port of `hydrogen_bakeout.py` (Browser and Node.js)
- `publications_data.js` & `publications.json`: Auto-generated from `LinkedIn Agent/posts/published_registry.json` (`status == "published"` only)
- `assets/publications/`: Clean public infographics copied during sync
- `app.js`: Bilingual (`EN / العربية`) portal controller, shared I18N dictionary, and MRT UI controller
- `settlement_app.js`: Bilingual Annex B Settlement UI controller (B.2.1, B.3.2.1, B.3.3, B.3.4, and 9.11.1.1 d))
- `bakeout_app.js`: Bilingual Hydrogen Bake-Out UI controller (NACE SP0296 Para. 4.3, API RP 945, AWS D10.10 Sec. 6.1.3 / Table 6.5, WRC 452, ASME PCC-2 Art. 210-5.2)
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

Then open `http://localhost:8080` in your browser (`#settlement` for Annex B Settlement, `#bakeout` for Hydrogen Bake-Out, `#writing` for LinkedIn Publications).
