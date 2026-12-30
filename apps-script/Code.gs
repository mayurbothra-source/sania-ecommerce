/**
 * SANIA – Google Sheet backend (Web App) v2
 *
 * Paste into: Sheet > Extensions > Apps Script. Then Deploy > New deployment > Web app.
 *
 * Sheet layout (as of Dec 2026):
 *   Row 1 = title/pricing note (skipped)
 *   Row 2 = headers: (blank) | PRODUCT CODE | Category | Price (₹) | (blank) | (blank) | M Qty | L Qty | XL Qty | 2XL | 3XL | 4XL | 5XL | 6XL
 *   Row 3+ = data rows. Column A may say "NEW STOCK-" for new arrivals.
 *
 * No Active column: every row with a non-empty product code is treated as active.
 * No Product Name column: the website uses the SKU as the display name.
 * No Image URL column: images come from Google Drive via productImages.ts.
 *
 * GET  -> { ok:true, products:[{ sku, name, category, price, image, sizes:{M:n,...}, active }] }
 * POST -> body (text/plain JSON) { sku, size, secret? }  reduces that size's Qty by 1.
 */

var SHEET_NAME = 'Sheet1';
var SIZES = ['M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'];

function doGet() {
  try {
    var t = readTable_();
    var products = t.rows.map(function (r) {
      var sku = String(r[t.col.code] || '').trim();
      if (!sku) return null;

      var sizes = {};
      SIZES.forEach(function (s) {
        var ci = t.col[s.toLowerCase()];
        if (ci === undefined) { sizes[s] = null; return; }
        var v = r[ci];
        sizes[s] = (v === '' || v === null || v === undefined) ? null : Number(v) || 0;
      });

      var price = r[t.col.price];
      return {
        sku: sku,
        name: sku,
        category: String(r[t.col.category] || '').trim(),
        price: (price === '' || price === null || price === undefined) ? null : Number(price),
        image: '',
        sizes: sizes,
        active: true
      };
    }).filter(function (p) { return p !== null; });
    return json_({ ok: true, products: products });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (secret && body.secret !== secret) return json_({ ok: false, error: 'Unauthorized' });

    var sku = String(body.sku || '').trim();
    var size = String(body.size || '').trim().toUpperCase();
    if (!sku || SIZES.indexOf(size) < 0) return json_({ ok: false, error: 'Invalid sku or size' });

    var t = readTable_();
    var colIdx = t.col[size.toLowerCase()];
    if (colIdx === undefined) return json_({ ok: false, error: 'Size column not found: ' + size });

    var rowPos = -1;
    for (var i = 0; i < t.rows.length; i++) {
      if (String(t.rows[i][t.col.code] || '').trim() === sku) { rowPos = i; break; }
    }
    if (rowPos < 0) return json_({ ok: false, error: 'SKU not found' });

    var cell = t.sheet.getRange(rowPos + t.dataStart + 1, colIdx + 1);
    var qty = Number(cell.getValue());
    if (!(qty > 0)) return json_({ ok: false, error: 'Out of stock' });
    cell.setValue(qty - 1);
    SpreadsheetApp.flush();
    return json_({ ok: true, sku: sku, size: size, qty: qty - 1 });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/**
 * Reads the sheet. Row 1 is a title row (skipped). Row 2 has headers.
 * Maps header names to column positions by normalising: lowercase, strip parens, strip " qty" suffix.
 */
function readTable_() {
  var sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME) || SpreadsheetApp.getActive().getSheets()[0];
  var values = sheet.getDataRange().getValues();

  // Find the header row: look for a row containing "PRODUCT CODE" (case-insensitive)
  var headerIdx = -1;
  for (var r = 0; r < Math.min(5, values.length); r++) {
    for (var c = 0; c < values[r].length; c++) {
      if (String(values[r][c]).trim().toUpperCase() === 'PRODUCT CODE') {
        headerIdx = r;
        break;
      }
    }
    if (headerIdx >= 0) break;
  }
  if (headerIdx < 0) throw new Error('Cannot find header row with PRODUCT CODE');

  var headers = values[headerIdx];
  var col = {};

  // Map well-known headers
  headers.forEach(function (h, i) {
    var raw = String(h).trim();
    var norm = raw.replace(/\(.*?\)/g, '').trim().toLowerCase().replace(/\s+qty$/, '');
    if (norm === 'product code') col.code = i;
    else if (norm === 'category') col.category = i;
    else if (norm === 'price') col.price = i;
    // Size columns: M, L, XL, 2XL, 3XL, 4XL, 5XL, 6XL
    else if (/^(m|l|xl|2xl|3xl|4xl|5xl|6xl)$/i.test(norm)) col[norm.toLowerCase()] = i;
  });

  if (col.code === undefined) throw new Error('Missing PRODUCT CODE column');

  var dataStart = headerIdx + 1;
  return { sheet: sheet, col: col, rows: values.slice(dataStart), dataStart: dataStart };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
