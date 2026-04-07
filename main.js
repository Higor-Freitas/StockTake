document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('inventory-file');
    const userSelect = document.getElementById('user-select');
    const locationSelect = document.getElementById('location-select');
    const categoryTrigger = document.getElementById('category-trigger');
    const categoryPanel = document.getElementById('category-panel');
    const categoryLabel = document.getElementById('category-label');
    const categoryInfo = document.getElementById('category-info');
    const inventoryBody = document.getElementById('inventory-body');
    const totalItemsSpan = document.getElementById('total-items');
    const pendingItemsSpan = document.getElementById('pending-items');
    const upcInput = document.getElementById('upc-input');
    const clearScanBtn = document.getElementById('clear-scan-btn');
    const scanFeedback = document.getElementById('scan-feedback');
    const exportBtn = document.getElementById('export-btn');
    const expectedSection = document.getElementById('expected-section');
    const expectedList = document.getElementById('expected-list');
    const expectedCount = document.getElementById('expected-count');
    const scanHistoryEl = document.getElementById('scan-history');
    const scanHistoryList = document.getElementById('scan-history-list');

    const syncBtn = document.getElementById('sync-btn');
    const progressOverlay = document.getElementById('progress-overlay');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const progressCancel = document.getElementById('progress-cancel');
    const settingsOverlay = document.getElementById('settings-overlay');
    const settingsClose = document.getElementById('settings-close');
    const settingsSave = document.getElementById('settings-save');
    const sheetsUrlInput = document.getElementById('sheets-url-input');
    const sheetsBtn = document.getElementById('sheets-btn');
    const reviewOverlay = document.getElementById('review-overlay');
    const reviewSubtitle = document.getElementById('review-subtitle');
    const reviewBody = document.getElementById('review-body');
    const reviewClose = document.getElementById('review-close');
    const reviewCancel = document.getElementById('review-cancel');
    const reviewConfirm = document.getElementById('review-confirm');

    const LOCATIONS = [
        'TechStar Castletroy',
        'TechStar Henry Street',
        'TechStar Jetland SC',
        'TechStar Galway',
        'TechStar Castlewest'
    ];

    const EXCLUDED_USER_IDS = new Set([37042, 55860, 123468, 184040]);

    // Internal write-off customer ID per store (fill in when available)
    const WRITE_OFF_CUSTOMER_IDS = {
        'TechStar Castletroy': 12924323,
        'TechStar Henry Street': 12609054,
        'TechStar Jetland SC': 21981964,
        'TechStar Galway': 12906200,
        'TechStar Castlewest': 26960793,
    };

    // RepairShopr location_id → store name
    const LOCATION_ID_MAP = {
        1067: 'TechStar Castletroy',
        1133: 'TechStar Henry Street',
        1272: 'TechStar Galway',
        2596: 'TechStar Jetland SC',
        2960: 'TechStar Castlewest'
    };

    const API_KEY = 'T9fd25c4a9d3a205b8-151aabe3bab0e8988bd1b1c18efa0374';
    const API_BASE = 'https://techstarlimerick.repairshopr.com/api/v1';

    const CATEGORY_GROUPS = new Map([
        ['Smartphones and Tablets', [
            'Smartphone', 'Smartphone;Alcatel', 'Smartphone;Doro', 'Smartphone;Samsung',
            'Smartphone;Xiaomi', 'Smartphone;Apple', 'Smartphone;Huawei', 'Smartphone;Nokia', 'Tablets'
        ]],
        ['Accessories (Smartphones and Tablets)', [
            'Tablet Accessories', 'Tablet Accessories;Cases', 'Tablet Accessories;Holder',
            'Smartphone Accessories', 'Smartphone Accessories;Smartphone Case',
            'Smartphone Accessories;Backup Battery', 'Smartphone Accessories;Chargers',
            'Smartphone Accessories;Other', 'Smartphone Accessories;Smartphone Holder',
            'Smartphone Accessories;FM Transmitter', 'Smartphone Accessories;Box Bundle'
        ]],
        ['Hydrogel', [
            'Smartphone Accessories;Hydrogel', 'Tablet Accessories;Hydrogel'
        ]],
        ['Tempered Glass', [
            'Smartphone Accessories;Smartphone Tempered Glass', 'Tablet Accessories;Tempered Glass'
        ]],
        ['Laptops and Desktops', [
            'Laptops', 'Laptops;New Laptop', 'Laptops;Other Laptop', 'Laptops;Apple Refurb',
            'Laptops;Gaming Laptop', 'Laptops;Refurb Laptop', 'Desktop;New Desktop',
            'Desktop;Gaming Desktop', 'Desktop;Refurb Desktop', 'Desktop;Custom Build', 'Desktop;iMac'
        ]],
        ['Monitors, TVs & Projectors', [
            'Monitors', 'TV', 'Projector'
        ]],
        ['Hardware Components', [
            'Components', 'Components;Motherboards;AMD Socket', 'Components;Motherboards;Intel Socket',
            'Components;Graphics Cards', 'Components;Processors;Intel', 'Components;Processors;AMD',
            'Components;Desktop Power Supply (PSU)', 'Components;Fans & Cooling',
            'Components;Desktop PC Case', 'Components;RGB Accessories', 'Components;Hubs'
        ]],
        ['Gaming', [
            'Gaming', 'Gaming;Accessories', 'Gaming;Headsets', 'Gaming;Mice', 'Gaming;Mic',
            'Gaming;Speakers', 'Gaming;Mouse Mat', 'Gaming;Keyboards', 'Gaming;Controller'
        ]],
        ['Gaming 2', [
            'Gaming;Bundles', 'Gaming;Games Console', 'Gaming;Cables',
            'Gaming;Furniture;Chair', 'Gaming;Furniture;Mat', 'Gaming;Furniture;Desk'
        ]],
        ['Smartphone Repair Parts', [
            'Repairs;Smartphone Repair', 'Repairs;Smartphone Repair;Smartphone Labour',
            'Repairs;Smartphone Repair;Smartphone Parts',
            'Repairs;Smartphone Repair;Smartphone Parts;Buttons',
            'Repairs;Smartphone Repair;Smartphone Parts;Charging Docks',
            'Repairs;Smartphone Repair;Smartphone Parts;Cams/Prox/Mic',
            'Repairs;Smartphone Repair;Smartphone Parts;Batteries',
            'Repairs;Smartphone Repair;Smartphone Parts;Earpiece/Speaker',
            'Repairs;Smartphone Repair;Smartphone Parts;Sim Tray',
            'Repairs;Smartphone Repair;Smartphone Parts;Misc Parts',
            'Repairs;Smartphone Repair;Smartphone Parts;Panels/Plates',
            'Repairs;Smartphone Repair;Smartphone Parts;WiFi Antenna',
            'Repairs;Smartphone Repair;Network Unlock'
        ]],
        ['Smartphone Screens', [
            'Repairs;Smartphone Repair;Smartphone Parts;Screens'
        ]],
        ['Laptop Repairs', [
            'Repairs;Laptop Repair', 'Repairs;Laptop Repair;Laptop Labour',
            'Repairs;Laptop Repair;Laptop Parts', 'Repairs;Laptop Repair;Laptop Parts;Laptop Screen',
            'Repairs;Laptop Repair;Laptop Parts;Refurbished Laptop Screen',
            'Repairs;Laptop Repair;Laptop Parts;Laptop HD',
            'Repairs;Laptop Repair;Laptop Parts;Laptop Batteries',
            'Repairs;Laptop Repair;Laptop Parts;Laptop Memory',
            'Repairs;Laptop Repair;Laptop Parts;Laptop Keyboards',
            'Repairs;Laptop Repair;Laptop Parts;Laptop DC Jack',
            'Repairs;SSD'
        ]],
        ['Tablet & Desktop Repair Parts', [
            'Repairs', 'Repairs;Tablet Repairs', 'Repairs;Tablet Repairs;Tablet Labour',
            'Repairs;Tablet Repairs;Tablet Parts',
            'Repairs;Tablet Repairs;Tablet Parts;Charging Docks',
            'Repairs;Tablet Repairs;Tablet Parts;Screens/Digitizers',
            'Repairs;Tablet Repairs;Tablet Parts;Batteries',
            'Repairs;Tablet Repairs;Tablet Parts;Buttons/Flex Cables',
            'Repairs;Desktop Repair', 'Repairs;Desktop Repair;Desktop Labour',
            'Repairs;Desktop Repair;Desktop Parts',
            'Repairs;Desktop Repair;Desktop Parts;Desktop Memory',
            'Repairs;Desktop Repair;Desktop Parts;Desktop HD',
            'Repairs;Specialist Repair', 'Repairs;Data Recovery'
        ]],
        ['Audio & Headphones', [
            'Earbuds', 'Earbuds;Wired', 'Earbuds;TWS', 'Earbuds;Wireless',
            'Headphones & Headsets', 'Headphones & Headsets;Headphones',
            'Headphones & Headsets;Headsets', 'Speakers', 'Sound Card', 'Gaming;Mic'
        ]],
        ['Storage', [
            'Storage', 'Storage;USB Key', 'Storage;SD Card', 'Storage;Hard Drive',
            'Storage;Hard Drive;External HD', 'Storage;Hard Drive;External HD;Portable HD',
            'Storage;Hard Drive;External HD;Desktop HD', 'Storage;External SSD',
            'Storage;DVD Drive', 'Storage;CD / DVD', 'Storage;Enclosures/Caddy', 'Card Reader'
        ]],
        ['Networking & Connectivity', [
            'Networking', 'Networking;Cards', 'Networking;Extenders', 'Networking;Routers',
            'Networking;Switch', 'Networking;USB', 'Networking;Smart Home', 'Networking;Camera',
            'USB Hub', 'CCTV'
        ]],
        ['Peripherals', [
            'Keyboards', 'Mice;Wireless', 'Mice;Wired', 'Mice;Wireless Presenter', 'Webcam'
        ]],
        ['Cables', [
            'Cables', 'Cables;Audio Cable', 'Cables;Network Cable', 'Cables;Power Cable',
            'Cables;USB Cable', 'Cables;Video Cable', 'Cables;OTG Cable', 'Cables;Adapter',
            'Cables;Smartphone Cable', 'Cables;Smartphone Cable;Attach Cables', 'Cables;Other Cable'
        ]],
        ['Printers & Cartridges', [
            'Printers;Inkjet Printer', 'Printers;Laser Printer', 'Cartridge;Ink', 'Cartridge;Toner'
        ]],
        ['Power & Cleaning', [
            'Batteries', 'Power Supply', 'Power Supply;Universal PSU',
            'Power Supply;Surge Protector/Gang Lead', 'Power Supply;Laptop Power Supply',
            'Power Supply;Adapters', 'Cleaning', 'Cleaning;Screen Wipe', 'Cleaning;Air Duster'
        ]],
        ['Software, Gadgets & Other', [
            'Paper', 'Software;Office', 'Software;AntiVirus', 'Software;Other',
            'Gadget', 'Gadget;Apple Watch', 'Gadget;Smartwatch', 'Gadget;Hoverboard',
            'Gadget;Scooter', 'Fitness Accessories'
        ]]
    ]);

    let inventoryMap = new Map();
    let locationColumns = {};
    let scannedItems = new Map();
    let selectedGroups = new Set();
    let syncAborted = false;
    let scanHistory = [];

    // ── File upload ────────────────────────────────────────────────
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => parseCSV(event.target.result);
        reader.readAsText(file);
    });


    function detectDelimiter(headerLine) {
        const counts = { ',': 0, ';': 0, '\t': 0 };
        let inQuotes = false;
        for (const ch of headerLine) {
            if (ch === '"') { inQuotes = !inQuotes; continue; }
            if (!inQuotes && counts[ch] !== undefined) counts[ch]++;
        }
        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    }

    // Full CSV parser — reads character by character so multiline quoted
    // fields (e.g. HTML in long_description) don't break row alignment.
    function parseAllRows(csv, delim) {
        const rows = [];
        let row = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < csv.length; i++) {
            const ch = csv[i];
            if (ch === '"') {
                if (inQuotes && csv[i + 1] === '"') { current += '"'; i++; }
                else inQuotes = !inQuotes;
            } else if (ch === delim && !inQuotes) {
                row.push(current.trim());
                current = '';
            } else if (ch === '\n' && !inQuotes) {
                row.push(current.trim());
                current = '';
                if (row.some(v => v !== '')) rows.push(row);
                row = [];
            } else {
                current += ch;
            }
        }
        // last row
        row.push(current.trim());
        if (row.some(v => v !== '')) rows.push(row);
        return rows;
    }

    function parseCSV(csv) {
        // Strip BOM and normalize line endings
        csv = csv.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

        // Detect delimiter from the first unquoted line (the header)
        const firstNL = csv.indexOf('\n');
        const delim = detectDelimiter(firstNL > -1 ? csv.substring(0, firstNL) : csv);
        console.log('[StockTech] Delimiter:', JSON.stringify(delim));

        const rows = parseAllRows(csv, delim);
        const headers = rows[0].map(h => h.toLowerCase());
        console.log('[StockTech] Rows parsed:', rows.length, '| Headers:', headers.length);

        // Exact-match first (strips non-alphanumeric for fuzzy match),
        // then falls back to partial — avoids 'category_id' winning over 'category_path'
        const normalize = s => s.replace(/[^a-z0-9]/g, '');
        const findCol = (exact, ...partials) => {
            const en = normalize(exact);
            let i = headers.findIndex(h => normalize(h) === en);
            if (i !== -1) return i;
            for (const p of partials) {
                const pn = normalize(p);
                const j = headers.findIndex(h => normalize(h).includes(pn));
                if (j !== -1) return j;
            }
            return -1;
        };

        const upcIndex = findCol('upc_code', 'upc');
        const catIndex = findCol('category_path', 'categorypath');
        const nameIndex = findCol('name', 'productname', 'product');

        console.log('[StockTech] Columns → UPC:', upcIndex, '| Category:', catIndex,
            '(', headers[catIndex], ') | Name:', nameIndex, '(', headers[nameIndex], ')');

        locationColumns = {};
        LOCATIONS.forEach(loc => {
            const idx = headers.findIndex(h =>
                h.includes(loc.toLowerCase()) && h.includes('quantity')
            );
            if (idx !== -1) locationColumns[loc] = idx;
        });
        console.log('[StockTech] Location columns:', locationColumns);

        inventoryMap.clear();
        const categories = new Set();

        for (let i = 1; i < rows.length; i++) {
            const values = rows[i];
            const upc = upcIndex !== -1 ? (values[upcIndex] ?? '').trim() : null;
            if (!upc) continue;

            const rawCat = catIndex !== -1 ? (values[catIndex] ?? '').trim() : '';
            const rawName = nameIndex !== -1 ? (values[nameIndex] ?? '').trim() : '';

            const item = {
                upc,
                name: rawName || 'Unknown Product',
                category: rawCat || 'Uncategorized',
                quantities: {}
            };

            LOCATIONS.forEach(loc => {
                const qty = locationColumns[loc] !== undefined ? values[locationColumns[loc]] : '0';
                item.quantities[loc] = parseInt(qty, 10) || 0;
            });

            inventoryMap.set(upc, item);
            if (item.category && item.category !== 'Uncategorized') categories.add(item.category);
        }

        console.log('[StockTech] Items loaded:', inventoryMap.size, '| Categories found:', categories.size);
        console.log('[StockTech] All categories in CSV:', Array.from(categories).sort().join('\n'));

        populateLocationDropdown();
        populateCategoryPanel(Array.from(categories).sort());

        locationSelect.disabled = false;
        categoryTrigger.disabled = false;
        clearScanBtn.disabled = false;
        exportBtn.disabled = false;

        updateScanReadiness();

        renderTable();
        updateStats();
    }

    // ── Users ──────────────────────────────────────────────────────
    async function loadUsers() {
        userSelect.innerHTML = '<option value="">Loading employees…</option>';
        userSelect.disabled = true;
        try {
            const res = await fetch(`${API_BASE}/users?api_key=${API_KEY}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            console.log('[StockTech] Users raw response:', data);

            // Normalize: API may return [[id, name], ...] or [{id, name, ...}, ...]
            const raw = data.users || [];
            const normalized = raw.map(u =>
                Array.isArray(u)
                    ? { id: u[0], name: u[1] }
                    : { id: u.id, name: u.name || u.full_name || u.username || '' }
            );

            const users = normalized
                .filter(u => u.id && !EXCLUDED_USER_IDS.has(Number(u.id)))
                .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

            console.log('[StockTech] Users loaded:', users.length);

            userSelect.innerHTML = '<option value="">Select Employee</option>';
            users.forEach(u => {
                const opt = document.createElement('option');
                opt.value = u.id;
                opt.textContent = u.name;
                userSelect.appendChild(opt);
            });
            userSelect.disabled = false;
        } catch (err) {
            userSelect.innerHTML = '<option value="">Failed to load — click to retry</option>';
            userSelect.disabled = false;
            userSelect.addEventListener('focus', () => {
                if (userSelect.options[0]?.text.includes('retry')) loadUsers();
            }, { once: true });
            console.error('[StockTech] Users error:', err);
        }
    }

    // ── Serial cache (localStorage, refreshed once per day) ────────
    const SERIAL_CACHE_KEY = 'stocktech_serials_v2';

    function getTodayStr() {
        return new Date().toISOString().slice(0, 10);
    }

    function loadSerialCache() {
        try {
            const raw = localStorage.getItem(SERIAL_CACHE_KEY);
            if (!raw) return null;
            const cache = JSON.parse(raw);
            if (cache.date !== getTodayStr()) return null;
            return cache.serials;
        } catch { return null; }
    }

    function saveSerialCache(serials) {
        try {
            localStorage.setItem(SERIAL_CACHE_KEY, JSON.stringify({
                date: getTodayStr(),
                serials
            }));
        } catch (e) {
            console.warn('[StockTech] Could not save serial cache (storage full?):', e);
        }
    }

    // ── API Sync ───────────────────────────────────────────────────
    syncBtn.addEventListener('click', () => startAPISync());

    progressCancel.addEventListener('click', () => {
        syncAborted = true;
        progressOverlay.style.display = 'none';
    });

    async function syncViaProxy(baseUrl) {
        const url = `${baseUrl}?action=sync`;
        progressText.textContent = 'Connecting to sync proxy…';
        progressBar.style.width = '10%';

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Proxy HTTP ${res.status}`);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || 'Proxy returned error');

        const source = data.cached
            ? `Cache from ${new Date(data.cachedAt).toLocaleTimeString()}`
            : 'Fresh from RepairShopr';
        progressText.textContent = `${source} — processing ${data.products.length} products…`;
        progressBar.style.width = '80%';

        await processAPIProducts(data.products);
        progressOverlay.style.display = 'none';
        console.log(`[StockTech] Proxy sync — ${source} | Products: ${data.products.length}`);
    }

    async function startAPISync() {
        syncAborted = false;
        progressOverlay.style.display = 'flex';
        progressBar.style.width = '0%';

        const proxyUrl = getSheetsURL();
        if (proxyUrl) {
            try {
                await syncViaProxy(proxyUrl);
                return;
            } catch (err) {
                console.warn('[StockTech] Proxy sync failed, falling back to direct API:', err.message);
                progressText.textContent = 'Proxy unavailable — connecting directly to RepairShopr…';
                progressBar.style.width = '0%';
            }
        } else {
            progressText.textContent = 'Connecting to RepairShopr…';
        }

        try {
            // Page 1 — get total_pages
            const first = await fetchAPIPage(1);
            if (!first) return;
            const totalPages = first.meta.total_pages;
            const allProducts = [...first.products];

            progressText.textContent = `Loading page 1 of ${totalPages}…`;
            progressBar.style.width = `${Math.round(1 / totalPages * 100)}%`;

            // Remaining pages in batches of 10
            const BATCH = 10;
            for (let p = 2; p <= totalPages; p += BATCH) {
                if (syncAborted) return;
                const batch = [];
                for (let b = p; b < p + BATCH && b <= totalPages; b++) batch.push(fetchAPIPage(b));
                const results = await Promise.all(batch);
                results.forEach(r => r && allProducts.push(...r.products));

                const pct = Math.round(Math.min(p + BATCH - 1, totalPages) / totalPages * 100);
                progressBar.style.width = `${pct}%`;
                progressText.textContent = `Loading page ${Math.min(p + BATCH - 1, totalPages)} of ${totalPages}…`;
            }

            progressText.textContent = `Processing ${allProducts.length} products…`;
            await processAPIProducts(allProducts);
            progressOverlay.style.display = 'none';

        } catch (err) {
            progressText.textContent = `Error: ${err.message}`;
            console.error('[StockTech] API sync error:', err);
        }
    }

    async function fetchAPIPage(page) {
        const res = await fetch(`${API_BASE}/products?api_key=${API_KEY}&page=${page}`);
        if (!res.ok) throw new Error(`HTTP ${res.status} on page ${page}`);
        return res.json();
    }

    async function processAPIProducts(products) {
        inventoryMap.clear();
        // Mark all 5 locations as available
        locationColumns = {};
        LOCATIONS.forEach(loc => { locationColumns[loc] = true; });

        const categories = new Set();
        const serializedProducts = [];

        // First pass: index non-serialized products by UPC
        products.forEach(p => {
            const cat = (p.category_path || '').trim();

            if (p.serialized) {
                serializedProducts.push(p);
                if (cat) categories.add(cat);
                return;
            }

            const upc = (p.upc_code || '').trim() || String(p.id);

            const quantities = {};
            LOCATIONS.forEach(loc => { quantities[loc] = 0; });
            (p.location_quantities || []).forEach(lq => {
                const name = LOCATION_ID_MAP[lq.location_id];
                if (name) quantities[name] = lq.quantity || 0;
            });

            const item = {
                upc,
                id: p.id,
                name: (p.name || '').trim() || 'Unknown Product',
                category: cat || 'Uncategorized',
                cost: parseFloat(p.price_cost || 0),
                quantities
            };

            inventoryMap.set(upc, item);
            if (item.category !== 'Uncategorized') categories.add(item.category);
        });

        // Second pass: serial numbers
        if (serializedProducts.length > 0) {

            // Path A — serials pre-loaded by proxy (no extra API calls needed)
            const hasProxySerials = serializedProducts.some(p => p.product_serials !== undefined);
            if (hasProxySerials) {
                progressText.textContent = `Processing ${serializedProducts.length} serialized products…`;
                const fetched = [];
                serializedProducts.forEach(p => {
                    const nameStr = (p.name || '').trim() || 'Unknown Product';
                    const catStr  = (p.category_path || '').trim() || 'Uncategorized';
                    (p.product_serials || []).forEach(s => {
                        const serialNum = s.serial;
                        if (!serialNum) return;
                        const quantities = {};
                        LOCATIONS.forEach(loc => { quantities[loc] = 0; });
                        const locName = LOCATION_ID_MAP[s.location_id];
                        if (locName) quantities[locName] = 1;
                        const item = {
                            upc: serialNum, id: p.id, serialized: true,
                            name: nameStr, category: catStr,
                            cost: parseFloat(p.price_cost || 0), quantities
                        };
                        inventoryMap.set(serialNum, item);
                        fetched.push(item);
                    });
                });
                saveSerialCache(fetched);

            // Path B — use localStorage daily cache
            } else {
            const cached = loadSerialCache();

            if (cached) {
                progressText.textContent = `Loading ${cached.length} serial numbers from cache…`;
                cached.forEach(item => inventoryMap.set(item.upc, item));
            } else {
                const SERIAL_BATCH = 5;
                const fetched = [];

                for (let i = 0; i < serializedProducts.length; i += SERIAL_BATCH) {
                    if (syncAborted) return;

                    const batchEnd = Math.min(i + SERIAL_BATCH, serializedProducts.length);
                    progressText.textContent = `Fetching serial numbers… ${batchEnd} / ${serializedProducts.length}`;
                    progressBar.style.width = `${Math.round(batchEnd / serializedProducts.length * 100)}%`;

                    await Promise.all(serializedProducts.slice(i, batchEnd).map(async p => {
                        try {
                            const res = await fetch(
                                `${API_BASE}/products/${p.id}/product_serials?api_key=${API_KEY}&per_page=200`
                            );
                            if (!res.ok) return;
                            const data = await res.json();

                            const nameStr = (p.name || '').trim() || 'Unknown Product';
                            const catStr = (p.category_path || '').trim() || 'Uncategorized';

                            (data.product_serials || []).forEach(s => {
                                const serialNum = (s.serial || s.serialnumber || s.serial_number || '').trim();
                                if (!serialNum) return;

                                const quantities = {};
                                LOCATIONS.forEach(loc => { quantities[loc] = 0; });
                                const locName = LOCATION_ID_MAP[s.location_id];
                                if (locName) quantities[locName] = 1;

                                const item = {
                                    upc: serialNum,
                                    id: p.id,
                                    serialized: true,
                                    name: nameStr,
                                    category: catStr,
                                    cost: parseFloat(p.price_cost || 0),
                                    quantities
                                };
                                inventoryMap.set(serialNum, item);
                                fetched.push(item);
                            });
                        } catch (err) {
                            console.warn(`[StockTech] Serials fetch failed for product ${p.id}:`, err);
                        }
                    }));
                }

                saveSerialCache(fetched);
            }
            } // end Path B
        }

        console.log('[StockTech] API — Items loaded:', inventoryMap.size,
            '| Categories:', categories.size,
            '| Serialized products:', serializedProducts.length);
        console.log('[StockTech] All categories from API:', Array.from(categories).sort().join('\n'));

        const screenItems = Array.from(inventoryMap.values()).filter(i => i.category === 'Repairs;Smartphone Repair;Smartphone Parts;Screens');
        console.log('[StockTech] Screens items in inventoryMap:', screenItems.length);
        console.log('[StockTech] Screens items detail:', screenItems.map(i => `UPC:${i.upc} | ${i.name} | qty:${JSON.stringify(i.quantities)}`).join('\n'));

        populateLocationDropdown();
        populateCategoryPanel(Array.from(categories).sort());

        locationSelect.disabled = false;
        categoryTrigger.disabled = false;
        clearScanBtn.disabled = false;
        exportBtn.disabled = false;

        loadUsers();
        updateScanReadiness();

        renderTable();
        updateStats();
    }

    // ── Location dropdown ──────────────────────────────────────────
    function populateLocationDropdown() {
        locationSelect.innerHTML = '<option value="">All Locations</option>';
        LOCATIONS.filter(loc => locationColumns[loc] !== undefined).forEach(loc => {
            const opt = document.createElement('option');
            opt.value = loc;
            opt.textContent = loc;
            locationSelect.appendChild(opt);
        });
    }

    // ── Group multi-select ─────────────────────────────────────────
    function getSelectedCategorySet() {
        if (selectedGroups.size === 0) return null; // null = no filter (all categories)
        const cats = new Set();
        selectedGroups.forEach(group => {
            (CATEGORY_GROUPS.get(group) || []).forEach(c => cats.add(c));
        });
        return cats;
    }

    function populateCategoryPanel(availableCategories) {
        categoryPanel.innerHTML = '';
        selectedGroups.clear();

        const availSet = new Set(availableCategories);

        CATEGORY_GROUPS.forEach((cats, group) => {
            // Only show groups that have at least one category present in the loaded inventory
            if (!cats.some(c => availSet.has(c))) return;

            const label = document.createElement('label');
            label.className = 'multi-select-option';

            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.value = group;
            cb.addEventListener('change', onGroupChange);

            label.appendChild(cb);
            label.appendChild(document.createTextNode(group));
            categoryPanel.appendChild(label);
        });

        updateGroupLabel();
        updateCategoryInfo();
    }

    function onGroupChange(e) {
        if (e.target.checked) selectedGroups.add(e.target.value);
        else selectedGroups.delete(e.target.value);
        updateGroupLabel();
        updateCategoryInfo();
        updateScanReadiness();
        renderExpectedList();
        renderTable();
        updateStats();
    }

    function updateScanReadiness() {
        const hasLocation = !!locationSelect.value;
        const hasGroup = selectedGroups.size > 0;
        const ready = hasLocation && hasGroup;

        upcInput.disabled = !ready;

        if (ready) {
            upcInput.placeholder = 'Scan or type UPC / serial number...';
            upcInput.focus();
        } else if (!hasLocation && !hasGroup) {
            upcInput.placeholder = 'Select a location and group to start scanning';
        } else if (!hasLocation) {
            upcInput.placeholder = 'Select a location to start scanning';
        } else {
            upcInput.placeholder = 'Select a group to start scanning';
        }
    }

    function updateGroupLabel() {
        if (selectedGroups.size === 0) {
            categoryLabel.textContent = 'All Groups';
        } else if (selectedGroups.size === 1) {
            categoryLabel.textContent = Array.from(selectedGroups)[0];
        } else {
            categoryLabel.textContent = `${selectedGroups.size} groups selected`;
        }
    }

    function updateCategoryInfo() {
        if (selectedGroups.size === 0) {
            categoryInfo.innerHTML = '<span class="category-info-empty">Select a group to see its categories</span>';
            return;
        }
        const lines = [];
        selectedGroups.forEach(group => {
            const cats = CATEGORY_GROUPS.get(group) || [];
            lines.push(`<strong>${group}:</strong> ${cats.join(', ')}`);
        });
        categoryInfo.innerHTML = lines.join('<br>');
    }

    // Toggle panel open/close
    categoryTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        categoryPanel.classList.toggle('open');
        categoryTrigger.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#category-multiselect')) {
            categoryPanel.classList.remove('open');
            categoryTrigger.classList.remove('open');
        }
    });

    // ── Scan logic ─────────────────────────────────────────────────
    upcInput.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const upc = upcInput.value.trim();
        upcInput.value = '';
        if (!upc) return;
        processUPC(upc);
    });

    function processUPC(upc) {
        // Ignore accidental single-key presses (e.g. scanner trigger keys like 'v')
        if (upc.length < 3) {
            showFeedback(`Invalid scan: "${upc}"`, 'error');
            return;
        }

        // If exact UPC not found, try stripping trailing non-numeric characters
        // (some scanners append a check/suffix character like 'v')
        if (!inventoryMap.has(upc)) {
            const normalized = upc.replace(/\D+$/, '');
            if (normalized.length > 0 && normalized !== upc && inventoryMap.has(normalized)) {
                upc = normalized;
            }
        }

        if (inventoryMap.has(upc)) {
            const ref = inventoryMap.get(upc);

            // Enforce group restriction
            const activeCats = getSelectedCategorySet();
            if (activeCats !== null && !activeCats.has(ref.category)) {
                showFeedback(`Blocked — "${ref.category}" not in selected group`, 'error');
                return;
            }

            // Enforce location restriction for serialized items
            const selectedLoc = locationSelect.value;
            if (ref.serialized && selectedLoc && !ref.quantities[selectedLoc]) {
                const serialLoc = Object.keys(ref.quantities).find(l => ref.quantities[l] > 0) || 'another location';
                showFeedback(`Blocked — serial belongs to ${serialLoc}`, 'error');
                return;
            }

            if (scannedItems.has(upc)) {
                scannedItems.get(upc).count += 1;
                showFeedback(`+1 — ${ref.name}`, 'success');
            } else {
                scannedItems.set(upc, { ...ref, count: 1, found: true });
                showFeedback(`Found: ${ref.name}`, 'success');
            }
        } else {
            if (scannedItems.has(upc)) {
                scannedItems.get(upc).count += 1;
                showFeedback(`+1 — UPC not in inventory`, 'error');
            } else {
                scannedItems.set(upc, {
                    upc, name: 'Not found in inventory', category: '—',
                    quantities: {}, count: 1, found: false
                });
                showFeedback(`UPC not found: ${upc}`, 'error');
            }
        }

        scanHistory.unshift({ upc, name: inventoryMap.has(upc) ? inventoryMap.get(upc).name : 'Not found in inventory' });
        if (scanHistory.length > 5) scanHistory.pop();
        renderScanHistory();

        renderExpectedList();
        renderTable();
        updateStats();
        updateSheetsBtn();
    }

    function renderScanHistory() {
        if (scanHistory.length === 0) {
            scanHistoryEl.style.display = 'none';
            return;
        }
        scanHistoryEl.style.display = '';
        scanHistoryList.innerHTML = scanHistory.map((entry, i) => `
            <div class="scan-history-item ${i === 0 ? 'scan-history-item--latest' : ''}">
                <span class="scan-history-upc">${entry.upc}</span>
                <span class="scan-history-name">${entry.name}</span>
            </div>
        `).join('');
    }

    function showFeedback(message, type) {
        scanFeedback.textContent = message;
        scanFeedback.className = `scan-feedback ${type}`;
        clearTimeout(scanFeedback._timer);
        scanFeedback._timer = setTimeout(() => {
            scanFeedback.textContent = '';
            scanFeedback.className = 'scan-feedback';
        }, 2500);
    }

    clearScanBtn.addEventListener('click', () => {
        scannedItems.clear();
        scanHistory = [];
        renderScanHistory();
        renderExpectedList();
        renderTable();
        updateStats();
        updateSheetsBtn();
        upcInput.focus();
    });

    // ── Expected items list ────────────────────────────────────────
    function renderExpectedList() {
        const loc = locationSelect.value;
        const activeCats = getSelectedCategorySet();

        if (!loc || activeCats === null) {
            expectedSection.style.display = 'none';
            return;
        }

        // All inventory items that belong to this location+group and haven't been scanned yet
        const pending = Array.from(inventoryMap.values()).filter(item => {
            if (!activeCats.has(item.category)) return false;
            if ((item.quantities[loc] ?? 0) < 1) return false;
            return !scannedItems.has(item.upc);
        }).sort((a, b) => a.name.localeCompare(b.name));

        expectedSection.style.display = '';
        expectedCount.textContent = pending.length === 0
            ? 'All scanned!'
            : `${pending.length} remaining`;
        expectedCount.classList.toggle('expected-count--warning', pending.length > 0);

        if (pending.length === 0) {
            expectedList.innerHTML = '<div class="expected-empty">All items in this group have been scanned.</div>';
            return;
        }

        expectedList.innerHTML = pending.map(item => `
            <div class="expected-item">
                <div class="expected-item-name">${item.name}</div>
                <div class="expected-item-meta">
                    ${item.serialized ? '<span class="badge-serial">S/N</span>' : ''}
                    <span class="expected-item-upc">${item.upc}</span>
                    <span class="expected-item-qty">Qty: ${item.quantities[loc]}</span>
                </div>
            </div>
        `).join('');
    }

    // ── Table render ───────────────────────────────────────────────
    function getExpected(item, location) {
        if (!item.found) return '—';
        if (location) return item.quantities[location] ?? 0;
        return Object.values(item.quantities).reduce((sum, q) => sum + q, 0);
    }

    function renderTable() {
        const selectedLoc = locationSelect.value;
        const activeCatsTable = getSelectedCategorySet();
        const rows = Array.from(scannedItems.values()).filter(item => {
            if (activeCatsTable === null) return true;
            return activeCatsTable.has(item.category);
        });

        if (rows.length === 0) {
            inventoryBody.innerHTML = '<tr class="empty-state"><td colspan="6">No items scanned yet</td></tr>';
            return;
        }

        inventoryBody.innerHTML = rows.map(item => `
            <tr class="${item.found ? '' : 'row-not-found'}">
                <td>
                    <strong>${item.upc}</strong>
                    ${item.serialized ? '<span class="badge-serial">S/N</span>' : ''}
                </td>
                <td>${item.name}</td>
                <td><span class="badge">${item.category}</span></td>
                <td>${getExpected(item, selectedLoc)}</td>
                <td><strong>${item.count}</strong></td>
                <td>
                    <button class="btn-icon btn-remove" data-upc="${item.upc}" title="Remove">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </td>
            </tr>
        `).join('');

        inventoryBody.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                scannedItems.delete(btn.dataset.upc);
                renderTable();
                updateStats();
                updateSheetsBtn();
            });
        });
    }

    function updateStats() {
        const total = Array.from(scannedItems.values()).reduce((sum, i) => sum + i.count, 0);
        const notFound = Array.from(scannedItems.values()).filter(i => !i.found).length;
        totalItemsSpan.textContent = total;
        pendingItemsSpan.textContent = notFound;
    }

    locationSelect.addEventListener('change', () => {
        updateScanReadiness();
        renderExpectedList();
        renderTable();
    });

    // ── Settings ───────────────────────────────────────────────────
    const SHEETS_URL_KEY = 'stocktech_sheets_url';
    const SHEETS_URL_DEFAULT = 'https://script.google.com/macros/s/AKfycbzbvRzCZ8m_xQb1-jFOLiHj4TadBfTDAQXGjx6B4OILq3F3f6Z85GDHlnVsSHBfDbCb/exec';

    // Auto-clear any old/invalid URL stored in localStorage so the
    // correct default is always used when no custom URL is set.
    (function migrateStoredURL() {
        const stored = localStorage.getItem(SHEETS_URL_KEY);
        if (stored && !stored.includes('AKfycbzbvRzCZ8m_xQb1-jFOLiHj4TadBfTDAQXGjx6B4OILq3F3f6Z85GDHlnVsSHBfDbCb')) {
            localStorage.removeItem(SHEETS_URL_KEY);
            console.log('[StockTech] Cleared outdated Sheets URL from localStorage');
        }
    })();

    function getSheetsURL() {
        return localStorage.getItem(SHEETS_URL_KEY) || SHEETS_URL_DEFAULT;
    }

    settingsClose.addEventListener('click', () => {
        settingsOverlay.style.display = 'none';
    });

    settingsOverlay.addEventListener('click', (e) => {
        if (e.target === settingsOverlay) settingsOverlay.style.display = 'none';
    });

    settingsSave.addEventListener('click', () => {
        const url = sheetsUrlInput.value.trim();
        if (url) localStorage.setItem(SHEETS_URL_KEY, url);
        else localStorage.removeItem(SHEETS_URL_KEY);
        settingsOverlay.style.display = 'none';
        showFeedback('Settings saved', 'success');
    });

    // ── Send to Sheets ──────────────────────────────────────────────
    sheetsBtn.addEventListener('click', () => {
        if (!userSelect.value) {
            showFeedback('Select an employee before submitting', 'error');
            return;
        }
        const location = locationSelect.value;
        if (!location) {
            showFeedback('Select a location before sending to Sheets', 'error');
            return;
        }
        if (scannedItems.size === 0) {
            showFeedback('No scanned items to send', 'error');
            return;
        }
        openReviewModal(location);
    });

    function openReviewModal(location) {
        const rows = Array.from(scannedItems.values());
        const activeCats = getSelectedCategorySet();

        // Items scanned with discrepancies
        const discrepancies = rows.filter(item => {
            if (!item.found) return true;
            return item.count !== Number(getExpected(item, location));
        });

        // Items in inventory that were never scanned at all
        const notScanned = Array.from(inventoryMap.values()).filter(item => {
            if (activeCats !== null && !activeCats.has(item.category)) return false;
            if ((item.quantities[location] ?? 0) < 1) return false;
            return !scannedItems.has(item.upc);
        }).sort((a, b) => a.name.localeCompare(b.name));

        reviewBody.innerHTML = '';

        const totalIssues = discrepancies.length + notScanned.length;

        if (totalIssues === 0) {
            reviewSubtitle.textContent = 'All scanned items match expected stock. Ready to submit.';
            reviewBody.innerHTML = `
                <div class="review-all-ok">
                    <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
                    <p>No discrepancies found — everything looks good!</p>
                </div>
            `;
            reviewConfirm.disabled = false;
            reviewOverlay.style.display = 'flex';
            return;
        }

        const parts = [];
        if (discrepancies.length > 0) parts.push(`${discrepancies.length} discrepanc${discrepancies.length === 1 ? 'y' : 'ies'}`);
        if (notScanned.length > 0) parts.push(`${notScanned.length} item${notScanned.length === 1 ? '' : 's'} not scanned`);
        reviewSubtitle.textContent = `${parts.join(' · ')} — acknowledge each item before submitting.`;

        reviewConfirm.disabled = true;
        let acknowledgedCount = 0;
        const totalToAck = totalIssues;

        function onAcknowledge(btn) {
            btn.addEventListener('click', () => {
                if (btn.dataset.acknowledged) return;
                btn.dataset.acknowledged = 'true';
                btn.textContent = '✓ Acknowledged';
                btn.classList.add('acknowledged');
                btn.closest('.review-item').classList.add('review-item-acked');
                acknowledgedCount++;
                if (acknowledgedCount === totalToAck) {
                    reviewConfirm.disabled = false;
                }
            });
        }

        if (discrepancies.length > 0) {
            const sectionHeader = document.createElement('div');
            sectionHeader.className = 'review-section-header';
            sectionHeader.textContent = 'Scanned — Discrepancies';
            reviewBody.appendChild(sectionHeader);

            discrepancies.forEach(item => {
                const expected = item.found ? Number(getExpected(item, location)) : 0;
                const diff = item.count - expected;
                let discText, discClass;

                if (!item.found) {
                    discText = `Not in inventory — scanned ${item.count}`;
                    discClass = 'disc-not-found';
                } else if (diff < 0) {
                    const n = Math.abs(diff);
                    discText = `Missing ${n} unit${n > 1 ? 's' : ''} — expected ${expected}, scanned ${item.count}`;
                    discClass = 'disc-missing';
                } else {
                    discText = `Excess ${diff} unit${diff > 1 ? 's' : ''} — expected ${expected}, scanned ${item.count}`;
                    discClass = 'disc-excess';
                }

                const el = document.createElement('div');
                el.className = 'review-item';
                el.innerHTML = `
                    <div class="review-item-info">
                        <span class="review-item-name">${item.name}</span>
                        <span class="review-item-meta">${item.upc} · ${item.category}</span>
                        <span class="review-disc ${discClass}">${discText}</span>
                    </div>
                    <button class="btn-acknowledge" data-upc="${item.upc}">I'm aware</button>
                `;
                reviewBody.appendChild(el);
                onAcknowledge(el.querySelector('.btn-acknowledge'));
            });
        }

        if (notScanned.length > 0) {
            const sectionHeader = document.createElement('div');
            sectionHeader.className = 'review-section-header';
            sectionHeader.textContent = 'Not Scanned — Missing from scan';
            reviewBody.appendChild(sectionHeader);

            notScanned.forEach(item => {
                const expected = item.quantities[location] ?? 0;
                const el = document.createElement('div');
                el.className = 'review-item';
                el.innerHTML = `
                    <div class="review-item-info">
                        <span class="review-item-name">${item.name}</span>
                        <span class="review-item-meta">${item.upc} · ${item.category}</span>
                        <span class="review-disc disc-not-scanned">Not scanned — expected ${expected} unit${expected !== 1 ? 's' : ''}</span>
                    </div>
                    <button class="btn-acknowledge" data-upc="${item.upc}">I'm aware</button>
                `;
                reviewBody.appendChild(el);
                onAcknowledge(el.querySelector('.btn-acknowledge'));
            });
        }

        reviewOverlay.style.display = 'flex';
    }

    reviewClose.addEventListener('click', () => { reviewOverlay.style.display = 'none'; });
    reviewCancel.addEventListener('click', () => { reviewOverlay.style.display = 'none'; });
    reviewOverlay.addEventListener('click', (e) => {
        if (e.target === reviewOverlay) reviewOverlay.style.display = 'none';
    });

    reviewConfirm.addEventListener('click', async () => {
        reviewOverlay.style.display = 'none';
        await doSendToSheets();
    });

    async function doSendToSheets() {
        const location = locationSelect.value;
        const url = getSheetsURL();
        console.log('[StockTech] Sending to URL:', url);
        const scannedRows = Array.from(scannedItems.values());

        // Items in inventory that were never scanned at all
        const activeCats = getSelectedCategorySet();
        const notScannedRows = Array.from(inventoryMap.values()).filter(item => {
            if (activeCats !== null && !activeCats.has(item.category)) return false;
            if ((item.quantities[location] ?? 0) < 1) return false;
            return !scannedItems.has(item.upc);
        });

        sheetsBtn.disabled = true;
        sheetsBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="16" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg> Submitting…`;

        const technicianName = userSelect.options[userSelect.selectedIndex]?.text || '';

        const scannedPayloadItems = scannedRows.map(item => {
            const unitCost = item.cost || 0;
            const totalCost = parseFloat((unitCost * item.count).toFixed(2));
            return {
                upc: item.upc,
                serialized: item.serialized || false,
                name: item.name,
                category: item.category,
                expected: getExpected(item, location),
                scanned: item.count,
                unit_cost: unitCost,
                total_cost: totalCost,
                status: (() => {
                    if (!item.found) return 'Not Found';
                    const exp = Number(getExpected(item, location));
                    if (item.count < exp) return 'Missing';
                    if (item.count > exp) return 'Excess';
                    return 'Found';
                })()
            };
        });

        const notScannedPayloadItems = notScannedRows.map(item => {
            const expected = item.quantities[location] ?? 0;
            const unitCost = item.cost || 0;
            return {
                upc: item.upc,
                serialized: item.serialized || false,
                name: item.name,
                category: item.category,
                expected,
                scanned: 0,
                unit_cost: unitCost,
                total_cost: 0,
                status: 'Not Scanned'
            };
        });

        const payload = {
            timestamp: new Date().toISOString(),
            location,
            technician: technicianName,
            items: [...scannedPayloadItems, ...notScannedPayloadItems]
        };

        try {
            // mode:'no-cors' is required — Apps Script redirects to a different
            // domain that doesn't include CORS headers, so a normal fetch is
            // blocked by the browser. With no-cors the request IS delivered to
            // Apps Script; the response is opaque (unreadable) but the data arrives.
            await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: JSON.stringify(payload),
                mode: 'no-cors'
            });

            // Write-off invoice: scanned items with missing units + fully unscanned items
            const missingScanned = scannedRows.filter(item =>
                item.found && item.count < Number(getExpected(item, location))
            );
            // Represent not-scanned items as fully missing (count: 0)
            const notScannedAsInvoice = notScannedRows.map(item => ({
                ...item, count: 0, found: true
            }));
            const writeOffItems = [...missingScanned, ...notScannedAsInvoice];

            if (writeOffItems.length > 0) {
                try {
                    const invoice = await createWriteOffInvoice(location, writeOffItems);
                    if (invoice) console.log('[StockTech] Write-off invoice created:', invoice);
                } catch (invoiceErr) {
                    console.error('[StockTech] Invoice error:', invoiceErr);
                    showFeedback(`Sheets OK, but invoice failed: ${invoiceErr.message}`, 'error');
                }
            }

            scannedItems.clear();
            renderTable();
            updateStats();
            renderExpectedList();
            showFeedback(`Sent ${payload.items.length} items to Google Sheets`, 'success');
        } catch (err) {
            showFeedback(`Failed to reach Sheets: ${err.message}`, 'error');
            console.error('[StockTech] Sheets error:', err);
        } finally {
            updateSheetsBtn();
            sheetsBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="16" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg> Submit`;
        }
    }

    // Enable sheets button when data is ready
    function updateSheetsBtn() {
        sheetsBtn.disabled = scannedItems.size === 0;
    }

    // ── Write-off invoice ──────────────────────────────────────────
    async function createWriteOffInvoice(location, missingItems) {
        const customerId = WRITE_OFF_CUSTOMER_IDS[location];
        if (!customerId) {
            console.warn('[StockTech] No write-off customer ID configured for:', location);
            return null;
        }

        const lineItems = missingItems.map(item => {
            const expected = Number(getExpected(item, location));
            const missing = expected - item.count;
            const lineItem = { quantity: missing, taxable: false };
            if (item.id) {
                lineItem.product_id = item.id;
                lineItem.price = 0.01;
            } else {
                lineItem.item = item.name;
                lineItem.name = `Stock Write-Off | UPC: ${item.upc} | Expected: ${expected}, Scanned: ${item.count}`;
                lineItem.price = 0.01;
            }
            return lineItem;
        });

        const res = await fetch(`${API_BASE}/invoices?api_key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customer_id: customerId,
                note: `Stock Take Write-Off — ${location} — ${new Date().toLocaleDateString()} — ${userSelect.options[userSelect.selectedIndex]?.text || ''}`,
                line_items: lineItems
            })
        });

        if (!res.ok) throw new Error(`Invoice API ${res.status}`);
        return res.json();
    }

    // ── Export ─────────────────────────────────────────────────────
    exportBtn.addEventListener('click', () => {
        const selectedLoc = locationSelect.value;
        const rows = Array.from(scannedItems.values());
        if (rows.length === 0) return;

        const headers = ['UPC Code', 'Product Name', 'Category', 'Expected Stock', 'Scanned Count', 'Status'];
        const csvRows = rows.map(item => [
            item.upc,
            `"${item.name.replace(/"/g, '""')}"`,
            `"${item.category.replace(/"/g, '""')}"`,
            getExpected(item, selectedLoc),
            item.count,
            item.found ? 'Found' : 'Not Found'
        ].join(','));

        const csvContent = [headers.join(','), ...csvRows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stock-take-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    });
});
