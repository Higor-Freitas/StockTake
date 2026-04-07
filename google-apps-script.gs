// ─────────────────────────────────────────────────────────────────
// StockTech — Google Apps Script
//
// DEPLOY INSTRUCTIONS:
// 1. Create a new Google Sheet at sheets.google.com
// 2. Copy its ID from the URL:
//    https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
// 3. Paste that ID into SPREADSHEET_ID below
// 4. Go to https://script.google.com → open this project
// 5. Run testConnection() once from the editor to grant Sheets permission
// 6. Click "Deploy" → "New deployment" (or "Manage deployments" → edit)
// 7. Type: Web app | Execute as: Me | Who has access: Anyone
// 8. Click "Deploy" — copy the Web App URL into the StockTech app Settings
// ─────────────────────────────────────────────────────────────────

const SPREADSHEET_ID       = 'PASTE_YOUR_SPREADSHEET_ID_HERE';
const SHEET_NAME           = 'Stock Takes';
const CACHE_SHEET_NAME     = 'Inventory Cache';
const CACHE_HOURS          = 3;       // How long the cached inventory is valid
const CHUNK_SIZE           = 45000;   // Characters per Sheet cell (max ~50k)

const RS_API_KEY  = 'T46abac91b23b23c7a-613055a175ffe7c4db4e27bbdd927f2f';
const RS_BASE     = 'https://techstarlimerick.repairshopr.com/api/v1';

// ── Run this once from the Apps Script editor to grant Sheets permission ──────
function testConnection() {
  try {
    const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    Logger.log('✅ Connected to spreadsheet: "%s" | Sheet: "%s"', ss.getName(), sheet.getName());
  } catch (err) {
    Logger.log('❌ Error: %s', err.message);
    throw err;
  }
}

// ── GET handler ───────────────────────────────────────────────────────────────
// GET /exec                → health check
// GET /exec?test=1         → verifies Sheets access
// GET /exec?action=sync    → returns inventory (from cache or fresh from API)
// GET /exec?action=sync&bust=1 → forces a fresh fetch from RepairShopr
function doGet(e) {
  const params = e.parameter || {};

  if (params.action === 'sync') {
    return handleSync(params.bust === '1');
  }

  if (params.test === '1') {
    try {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      return jsonResponse({ ok: true, spreadsheet: ss.getName() });
    } catch (err) {
      return jsonResponse({ ok: false, error: err.message });
    }
  }

  return ContentService
    .createTextOutput('StockTech Sheets endpoint is active.')
    .setMimeType(ContentService.MimeType.TEXT);
}

// ── Inventory sync proxy ──────────────────────────────────────────────────────
function handleSync(forceBust) {
  try {
    if (!forceBust) {
      const cached = getCachedInventory();
      if (cached) {
        return jsonResponse({
          ok: true,
          cached: true,
          cachedAt: cached.timestamp,
          products: cached.products
        });
      }
    }

    const products = fetchInventoryFromRepairShopr();
    const timestamp = new Date().toISOString();
    setCachedInventory(products, timestamp);

    return jsonResponse({ ok: true, cached: false, cachedAt: timestamp, products });

  } catch (err) {
    Logger.log('handleSync error: %s\n%s', err.message, err.stack);
    return jsonResponse({ ok: false, error: err.message });
  }
}

function fetchInventoryFromRepairShopr() {
  // Page 1 — get total count
  const first = fetchProductPage(1);
  const totalPages = first.meta.total_pages;
  const allProducts = [...first.products];

  for (let p = 2; p <= totalPages; p++) {
    Utilities.sleep(300); // stay well under RepairShopr rate limits
    allProducts.push(...fetchProductPage(p).products);
  }

  const serializedProducts = [];

  // Reduce each product to the fields the client needs
  const reduced = allProducts.map(p => {
    const product = {
      id:                 p.id,
      name:               p.name               || '',
      category_path:      p.category_path      || '',
      upc_code:           p.upc_code           || '',
      price_cost:         p.price_cost         || 0,
      serialized:         !!p.serialized,
      location_quantities: (p.location_quantities || []).map(lq => ({
        location_id: lq.location_id,
        quantity:    lq.quantity || 0
      }))
    };
    if (p.serialized) serializedProducts.push({ id: p.id, name: p.name, category_path: p.category_path, price_cost: p.price_cost });
    return product;
  });

  // Fetch serial numbers server-side (no CORS issues here)
  serializedProducts.forEach(p => {
    Utilities.sleep(300);
    try {
      const res  = UrlFetchApp.fetch(`${RS_BASE}/products/${p.id}/product_serials?api_key=${RS_API_KEY}&per_page=200`);
      const data = JSON.parse(res.getContentText());

      const serials = (data.product_serials || [])
        .map(s => ({
          serial:      (s.serial || s.serialnumber || s.serial_number || '').trim(),
          location_id: s.location_id
        }))
        .filter(s => s.serial);

      const target = reduced.find(r => r.id === p.id);
      if (target) target.product_serials = serials;
    } catch (err) {
      Logger.log('Serial fetch failed for product %s: %s', p.id, err.message);
    }
  });

  return reduced;
}

function fetchProductPage(page) {
  const res = UrlFetchApp.fetch(`${RS_BASE}/products?api_key=${RS_API_KEY}&page=${page}`);
  return JSON.parse(res.getContentText());
}

// ── Sheet cache helpers ───────────────────────────────────────────────────────
function getCachedInventory() {
  try {
    const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(CACHE_SHEET_NAME);
    if (!sheet) return null;

    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return null;

    const timestamp   = data[0][0];
    const totalChunks = data[0][1];
    const ageHours    = (new Date() - new Date(timestamp)) / 3600000;
    if (ageHours > CACHE_HOURS) return null;

    let json = '';
    for (let i = 1; i <= totalChunks; i++) json += data[i][0];

    return { timestamp, products: JSON.parse(json) };
  } catch (err) {
    Logger.log('getCachedInventory error: %s', err.message);
    return null;
  }
}

function setCachedInventory(products, timestamp) {
  try {
    const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet   = ss.getSheetByName(CACHE_SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(CACHE_SHEET_NAME);
    sheet.clearContents();

    const json   = JSON.stringify(products);
    const chunks = [];
    for (let i = 0; i < json.length; i += CHUNK_SIZE) {
      chunks.push([json.substring(i, i + CHUNK_SIZE)]);
    }

    sheet.getRange(1, 1, 1, 2).setValues([[timestamp, chunks.length]]);
    if (chunks.length > 0) sheet.getRange(2, 1, chunks.length, 1).setValues(chunks);
  } catch (err) {
    Logger.log('setCachedInventory error: %s', err.message);
  }
}

// ── POST handler (stock take submission) ─────────────────────────────────────
function doPost(e) {
  try {
    const payload  = JSON.parse(e.postData.contents);
    const ss       = SpreadsheetApp.openById(SPREADSHEET_ID);
    let   sheet    = ss.getSheetByName(SHEET_NAME);

    // Create sheet + header row on first use
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        'Timestamp', 'Location', 'Employee', 'UPC Code',
        'Product Name', 'Category',
        'Expected Stock', 'Scanned Count',
        'Unit Cost (€)', 'Total Cost (€)', 'Status'
      ]);
      sheet.getRange(1, 1, 1, 11).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    const ts         = payload.timestamp  || new Date().toISOString();
    const location   = payload.location   || 'Unknown';
    const technician = payload.technician || 'Unknown';

    payload.items.forEach(item => {
      sheet.appendRow([
        ts,
        location,
        technician,
        item.upc,
        item.name,
        item.category,
        item.expected,
        item.scanned,
        item.unit_cost  || 0,
        item.total_cost || 0,
        item.status
      ]);
    });

    return jsonResponse({ ok: true, rows: payload.items.length });

  } catch (err) {
    Logger.log('doPost error: %s', err.message);
    return jsonResponse({ ok: false, error: err.message });
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
