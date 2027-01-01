/**
 * SANIA – Google Sheet backend (Web App) v3
 *
 * Sheet layout (Dec 2026):
 *   Row 1 = title/pricing note (skipped)
 *   Row 2 = headers: (blank) | PRODUCT CODE | Category | M Qty | M Price (₹) | L Qty | L Price (₹) | XL Qty | XL Price (₹) | 2XL | 2XL Price (₹) | 3XL | 3XL Price (₹) | 4XL | 4XL Price (₹) | 5XL | 5XL Price (₹) | 6XL | 6XL Price (₹)
 *   Row 3+ = data rows.
 *
 * Each size has a Qty column and a Price column. Price can vary by size.
 *
 * GET  -> { ok:true, products:[{ sku, name, category, price, image, sizes:{M:n,...}, prices:{M:n,...}, active }] }
 * POST -> body { sku, size, secret? }  reduces that size's Qty by 1.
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
      var prices = {};
      var firstPrice = null;
      SIZES.forEach(function (s) {
        var qtyCol = t.col[s.toLowerCase() + '_qty'];
        var priceCol = t.col[s.toLowerCase() + '_price'];

        if (qtyCol === undefined) { sizes[s] = null; } else {
          var v = r[qtyCol];
          sizes[s] = (v === '' || v === null || v === undefined) ? null : Number(v) || 0;
        }

        if (priceCol !== undefined) {
          var pv = r[priceCol];
          var p = (pv === '' || pv === null || pv === undefined) ? null : Number(pv) || null;
          prices[s] = p;
          if (p !== null && firstPrice === null) firstPrice = p;
        } else {
          prices[s] = null;
        }
      });

      return {
        sku: sku,
        name: sku,
        category: String(r[t.col.category] || '').trim(),
        price: firstPrice,
        image: '',
        sizes: sizes,
        prices: prices,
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
    var orderQty = Math.max(1, Math.min(10, Number(body.qty) || 1));
    if (!sku || SIZES.indexOf(size) < 0) return json_({ ok: false, error: 'Invalid sku or size' });

    var t = readTable_();
    var colIdx = t.col[size.toLowerCase() + '_qty'];
    if (colIdx === undefined) return json_({ ok: false, error: 'Size column not found: ' + size });

    var rowPos = -1;
    for (var i = 0; i < t.rows.length; i++) {
      if (String(t.rows[i][t.col.code] || '').trim() === sku) { rowPos = i; break; }
    }
    if (rowPos < 0) return json_({ ok: false, error: 'SKU not found' });

    var cell = t.sheet.getRange(rowPos + t.dataStart + 1, colIdx + 1);
    var qty = Number(cell.getValue());
    if (!(qty > 0)) return json_({ ok: false, error: 'Out of stock' });
    if (qty < orderQty) return json_({ ok: false, error: 'Only ' + qty + ' left in stock' });
    cell.setValue(qty - orderQty);
    SpreadsheetApp.flush();
    return json_({ ok: true, sku: sku, size: size, qty: qty - orderQty });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function readTable_() {
  var sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME) || SpreadsheetApp.getActive().getSheets()[0];
  var values = sheet.getDataRange().getValues();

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

  headers.forEach(function (h, i) {
    var raw = String(h).trim();
    var norm = raw.replace(/\(.*?\)/g, '').trim().toLowerCase();

    if (norm === 'product code') { col.code = i; return; }
    if (norm === 'category') { col.category = i; return; }

    // Check for price columns: "M Price", "L Price", "2XL Price", etc.
    var priceMatch = norm.match(/^(m|l|xl|2xl|3xl|4xl|5xl|6xl)\s+price$/i);
    if (priceMatch) {
      col[priceMatch[1].toLowerCase() + '_price'] = i;
      return;
    }

    // Check for qty columns: "M Qty", "L Qty", or bare size names "2XL", "3XL"
    var qtyNorm = norm.replace(/\s+qty$/, '');
    if (/^(m|l|xl|2xl|3xl|4xl|5xl|6xl)$/i.test(qtyNorm)) {
      col[qtyNorm.toLowerCase() + '_qty'] = i;
    }
  });

  if (col.code === undefined) throw new Error('Missing PRODUCT CODE column');

  var dataStart = headerIdx + 1;
  return { sheet: sheet, col: col, rows: values.slice(dataStart), dataStart: dataStart };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
