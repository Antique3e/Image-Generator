
// ── Toast notification system ──
function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <div class="toast-icon">
            <svg width="14" height="14" viewBox="-0.5 0 25 25" fill="none">
                <path d="M12 21.5C17.1086 21.5 21.25 17.3586 21.25 12.25C21.25 7.14137 17.1086 3 12 3C6.89137 3 2.75 7.14137 2.75 12.25C2.75 17.3586 6.89137 21.5 12 21.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M12.9309 8.15005C12.9256 8.39231 12.825 8.62272 12.6509 8.79123C12.4767 8.95974 12.2431 9.05271 12.0008 9.05002C11.8242 9.04413 11.6533 8.98641 11.5093 8.884C11.3652 8.7816 11.2546 8.63903 11.1911 8.47415C11.1275 8.30927 11.1139 8.12932 11.152 7.95675C11.19 7.78419 11.278 7.6267 11.405 7.50381C11.532 7.38093 11.6923 7.29814 11.866 7.26578C12.0397 7.23341 12.2192 7.25289 12.3819 7.32181C12.5446 7.39072 12.6834 7.506 12.781 7.65329C12.8787 7.80057 12.9308 7.97335 12.9309 8.15005ZM11.2909 16.5301V11.1501C11.2882 11.0556 11.3046 10.9615 11.3392 10.8736C11.3738 10.7857 11.4258 10.7057 11.4922 10.6385C11.5585 10.5712 11.6378 10.518 11.7252 10.4822C11.8126 10.4464 11.9064 10.4286 12.0008 10.43C12.094 10.4299 12.1863 10.4487 12.272 10.4853C12.3577 10.5218 12.4352 10.5753 12.4997 10.6426C12.5642 10.7099 12.6143 10.7895 12.6472 10.8767C12.6801 10.9639 12.6949 11.0569 12.6908 11.1501V16.5301C12.6908 16.622 12.6727 16.713 12.6376 16.7979C12.6024 16.8828 12.5508 16.96 12.4858 17.025C12.4208 17.09 12.3437 17.1415 12.2588 17.1767C12.1738 17.2119 12.0828 17.23 11.9909 17.23C11.899 17.23 11.8079 17.2119 11.723 17.1767C11.6381 17.1415 11.5609 17.09 11.4959 17.025C11.4309 16.96 11.3793 16.8828 11.3442 16.7979C11.309 16.713 11.2909 16.622 11.2909 16.5301Z" fill="currentColor"/>
            </svg>
        </div>
        <span class="toast-message">${message}</span>
        <div class="toast-close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M7 7L17 17M17 7L7 17" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            </svg>
        </div>`;

    // Close on click
    toast.querySelector('.toast-close').addEventListener('click', () => removeToast(toast));

    container.appendChild(toast);

    // Auto-dismiss after 5 seconds
    setTimeout(() => removeToast(toast), 5000);
}

function removeToast(toast) {
    if (toast.classList.contains('removing')) return;
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 350);
}

// ── Grid helpers ──
const MIN_CELLS = 12;
const COLS = 6;
const placeholderColors = ['#111111', '#0f0f12', '#100f11', '#12100f', '#0f1210', '#101010', '#0f0f11', '#110f10', '#100f10', '#0f1011', '#110f11', '#101110'];

const grid = document.getElementById('masonry-grid');
let selectedItems = new Set();

function createPlaceholder() {
    const color = placeholderColors[Math.floor(Math.random() * placeholderColors.length)];
    const item = document.createElement('div');
    item.className = 'grid-item';
    item.dataset.placeholder = 'true';
    item.innerHTML = `
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='270' height='480'%3E%3Crect width='270' height='480' fill='${encodeURIComponent(color)}'/%3E%3C/svg%3E" style="background:${color};">
        <div class="grid-hover-overlay"></div>
        <div class="grid-check">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                <path d="M4 12.6111L8.92308 17.5L20 6.5" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </div>`;
    return item;
}

function createImageItem(url, meta) {
    meta = meta || {};
    const item = document.createElement('div');
    item.className = 'grid-item';
    item.dataset.id = Date.now() + Math.random();
    if (meta.prompt) item.dataset.prompt = meta.prompt;
    if (meta.model) item.dataset.model = meta.model;
    if (meta.modelId) item.dataset.modelId = meta.modelId;
    if (meta.resolution) item.dataset.resolution = meta.resolution;
    if (meta.aspect) item.dataset.aspect = meta.aspect;
    if (meta.refs && meta.refs.length) item.dataset.refs = JSON.stringify(meta.refs);
    item.dataset.createdAt = meta.createdAt || Date.now();
    // Extract filename from URL for server-side delete
    const parts = url.split('/');
    item.dataset.filename = parts[parts.length - 1];
    item.innerHTML = `
        <img src="${url}" style="background:#111;">
        <div class="grid-hover-overlay"></div>
        <div class="grid-check">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                <path d="M4 12.6111L8.92308 17.5L20 6.5" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </div>`;
    item.addEventListener('click', () => toggleGridItem(item, item.dataset.id));
    item.querySelector('img').addEventListener('click', (e) => {
        if (!selectMode) openDetailModal(item);
    });
    item.querySelector('img').addEventListener('load', () => resizeMasonryItem(item));
    return item;
}

function fillPlaceholders() {
    // Count real images
    const realCount = grid.querySelectorAll('.grid-item:not([data-placeholder])').length;
    // Remove all existing placeholders
    grid.querySelectorAll('.grid-item[data-placeholder]').forEach(p => p.remove());
    // Calculate how many total cells needed (min 12, always multiple of 6)
    const totalNeeded = Math.max(MIN_CELLS, Math.ceil(realCount / COLS) * COLS);
    const placeholdersNeeded = totalNeeded - realCount;
    for (let i = 0; i < placeholdersNeeded; i++) {
        grid.appendChild(createPlaceholder());
    }
    // Update scroll padding after grid changes
    requestAnimationFrame(updateScrollPadding);
    // Recalculate masonry spans after grid changes
    requestAnimationFrame(resizeAllMasonryItems);
}

// ── Scroll Padding ──
function updateScrollPadding() {
    const wrapper = document.querySelector('.image-grid-wrapper');
    const firstItem = grid.querySelector('.grid-item');
    if (!firstItem) return;

    // Measure the actual top offset of the first row (accounts for header + all margins/padding)
    const scrollY = window.scrollY || window.pageYOffset;
    const firstItemTop = firstItem.getBoundingClientRect().top + scrollY;
    const rowHeight = firstItem.offsetHeight;

    // Padding = viewport - firstItemTop - one row height
    // This ensures the last row lands at exactly the same position as the first row
    const needed = window.innerHeight - firstItemTop - rowHeight;
    wrapper.style.paddingBottom = Math.max(160, needed) + 'px';
}

// ── Masonry layout (Pinterest-style) ──
const MASONRY_ROW_HEIGHT = 10;
const MASONRY_GAP = 14;

function getMasonryColumnWidth() {
    const gridWidth = grid.offsetWidth;
    const cols = parseInt(getComputedStyle(grid).getPropertyValue('--grid-cols')) || 6;
    const totalGapWidth = (cols - 1) * MASONRY_GAP;
    return (gridWidth - totalGapWidth) / cols;
}

function resizeMasonryItem(item) {
    const img = item.querySelector('img');
    if (!img) return;
    const colWidth = getMasonryColumnWidth();
    let height;

    if (item.dataset.placeholder || item.classList.contains('status-card')) {
        height = colWidth * (4 / 3);
    } else if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        height = colWidth * (img.naturalHeight / img.naturalWidth);
    } else {
        height = colWidth * (4 / 3);
    }

    const rowSpan = Math.ceil((height + MASONRY_GAP) / (MASONRY_ROW_HEIGHT + MASONRY_GAP));
    item.style.gridRowEnd = 'span ' + rowSpan;
}

function resizeAllMasonryItems() {
    grid.querySelectorAll('.grid-item').forEach(resizeMasonryItem);
}

let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        requestAnimationFrame(() => {
            updateScrollPadding();
            resizeAllMasonryItems();
        });
    }, 100);
});

// Start with 12 placeholders (will be replaced by saved images on load)
for (let i = 0; i < MIN_CELLS; i++) {
    grid.appendChild(createPlaceholder());
}

// ── Selection mode (toggled by Select tab) ──
let selectMode = false;
const tabImage = document.getElementById('tab-image');
const tabSelect = document.getElementById('tab-select');
const selectionLeft = document.getElementById('header-left-selection');

tabSelect.addEventListener('click', () => {
    selectMode = true;
    tabSelect.classList.add('active');
    tabImage.classList.remove('active');
    selectionLeft.classList.add('visible');
    updateSelectionHeader();
    // Slide ui-container down
    const uic = document.querySelector('.ui-container');
    if (uic) uic.classList.add('hidden-slide');
});

tabImage.addEventListener('click', () => {
    selectMode = false;
    tabImage.classList.add('active');
    tabSelect.classList.remove('active');
    // Clear selection and hide controls
    selectedItems.clear();
    document.querySelectorAll('.grid-item.selected').forEach(el => el.classList.remove('selected'));
    selectionLeft.classList.remove('visible');
    // Slide ui-container back up
    const uic = document.querySelector('.ui-container');
    if (uic) uic.classList.remove('hidden-slide');
});

function toggleGridItem(item, id) {
    if (!selectMode) return; // only select in Select mode
    if (selectedItems.has(id)) {
        selectedItems.delete(id);
        item.classList.remove('selected');
    } else {
        selectedItems.add(id);
        item.classList.add('selected');
    }
    updateSelectionHeader();
}

function updateSelectionHeader() {
    const countText = document.getElementById('selection-count-text');
    const count = selectedItems.size;
    countText.textContent = count > 0 ? `${count} Selected` : '0 Selected';
}

// Clear selection
document.getElementById('btn-clear').addEventListener('click', () => {
    selectedItems.clear();
    document.querySelectorAll('.grid-item.selected').forEach(el => el.classList.remove('selected'));
    updateSelectionHeader();
});

// Delete selected
document.getElementById('btn-delete').addEventListener('click', async () => {
    const items = [];
    selectedItems.forEach(id => {
        const el = grid.querySelector(`[data-id="${id}"]`);
        if (el) items.push(el);
    });

    // Delete from server
    for (const el of items) {
        const filename = el.dataset.filename;
        if (filename) {
            try {
                await fetch(`/images/${encodeURIComponent(filename)}`, { method: 'DELETE' });
            } catch (e) { /* ignore */ }
        }
        el.remove();
    }

    const count = items.length;
    selectedItems.clear();
    updateSelectionHeader();
    showToast(`Deleted ${count} item(s)`);
});

// Download selected (only actual images, not status cards)
document.getElementById('btn-download').addEventListener('click', () => {
    const imageEls = [];
    selectedItems.forEach(id => {
        const el = grid.querySelector(`[data-id="${id}"]`);
        if (el && !el.dataset.genStatus) imageEls.push(el);
    });
    if (imageEls.length === 0) {
        showToast('Nothing to download');
        return;
    }
    imageEls.forEach(el => {
        const img = el.querySelector('img');
        if (img && img.src) {
            const a = document.createElement('a');
            a.href = img.src;
            a.download = el.dataset.filename || 'image.png';
            a.click();
        }
    });
    showToast(`Downloading ${imageEls.length} image(s)...`);
});

// ── Tabs ──
document.getElementById('tab-image').addEventListener('click', function () {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
});
document.getElementById('tab-select').addEventListener('click', function () {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
});

// ── Textarea auto-height ──
const promptInput = document.getElementById('prompt-input');
const LINE_HEIGHT = 24, DEFAULT_HEIGHT = 48, MAX_HEIGHT = 120;
function resizeTextarea() {
    promptInput.style.height = DEFAULT_HEIGHT + 'px';
    promptInput.classList.remove('scrollable');
    const s = promptInput.scrollHeight;

    if (s <= DEFAULT_HEIGHT) { promptInput.style.height = DEFAULT_HEIGHT + 'px'; }
    else if (s >= MAX_HEIGHT) { promptInput.style.height = MAX_HEIGHT + 'px'; promptInput.classList.add('scrollable'); }
    else { promptInput.style.height = Math.ceil(s / LINE_HEIGHT) * LINE_HEIGHT + 'px'; }
}
promptInput.addEventListener('input', resizeTextarea);
promptInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); document.getElementById('gen-btn').click(); } });

// ── File upload & previews ──
const fileInput = document.getElementById('file-input');
const previewArea = document.getElementById('preview-area');
const initialPlus = document.getElementById('initial-plus');

// Handle Paste Images
promptInput.addEventListener('paste', e => {
    if (e.clipboardData && e.clipboardData.items) {
        const items = e.clipboardData.items;
        let pastedImage = false;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const blob = items[i].getAsFile();
                const reader = new FileReader();
                reader.onload = ev => {
                    handleNewUpload(ev.target.result);
                    resizeTextarea();
                };
                reader.readAsDataURL(blob);
                pastedImage = true;
            }
        }
        if (pastedImage) {
            initialPlus.classList.add('hidden');
        }
    }
});

fileInput.addEventListener('change', e => {
    Array.from(e.target.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = ev => {
            handleNewUpload(ev.target.result);
            resizeTextarea();
        };
        reader.readAsDataURL(file);
    });
    if (e.target.files.length) initialPlus.classList.add('hidden');
    fileInput.value = '';
});

// ── Drag and Drop handling for ui-container ──
const uiContainer = document.querySelector('.ui-container');

uiContainer.addEventListener('dragover', e => {
    e.preventDefault();
    uiContainer.classList.add('drag-active');
});

uiContainer.addEventListener('dragleave', e => {
    e.preventDefault();
    if (!uiContainer.contains(e.relatedTarget)) {
        uiContainer.classList.remove('drag-active');
    }
});

uiContainer.addEventListener('drop', e => {
    e.preventDefault();
    uiContainer.classList.remove('drag-active');

    if (e.dataTransfer.files && e.dataTransfer.files.length) {
        let hasImage = false;
        Array.from(e.dataTransfer.files).forEach(file => {
            if (file.type.indexOf('image/') !== -1) {
                hasImage = true;
                const reader = new FileReader();
                reader.onload = ev => {
                    handleNewUpload(ev.target.result);
                    resizeTextarea();
                };
                reader.readAsDataURL(file);
            }
        });
        if (hasImage) {
            initialPlus.classList.add('hidden');
        }
    }
});

// ── IndexedDB for persistent image uploads ──
const _DB_NAME = 'FalUploads', _STORE = 'imgs', _DB_VER = 1;
function _openDB() {
    return new Promise((ok, no) => {
        const r = indexedDB.open(_DB_NAME, _DB_VER);
        r.onupgradeneeded = e => { e.target.result.createObjectStore(_STORE, { keyPath: 'id', autoIncrement: true }); };
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
    });
}
async function _dbSave(src) {
    const db = await _openDB();
    return new Promise(ok => {
        const tx = db.transaction(_STORE, 'readwrite');
        const req = tx.objectStore(_STORE).add({ src });
        req.onsuccess = () => ok(req.result);
    });
}
async function _dbDelete(id) {
    const db = await _openDB();
    const tx = db.transaction(_STORE, 'readwrite');
    tx.objectStore(_STORE).delete(id);
}
async function _dbClear() {
    const db = await _openDB();
    const tx = db.transaction(_STORE, 'readwrite');
    tx.objectStore(_STORE).clear();
}
async function _dbGetAll() {
    const db = await _openDB();
    return new Promise(ok => {
        const tx = db.transaction(_STORE, 'readonly');
        const req = tx.objectStore(_STORE).getAll();
        req.onsuccess = () => ok(req.result || []);
        req.onerror = () => ok([]);
    });
}

function addPreview(src, dbId) {
    const wrap = document.createElement('div');
    wrap.className = 'image-wrapper';
    wrap.innerHTML = `
                <img src="${src}">
                <div class="delete-btn">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M6.99486 7.00636C6.60433 7.39689 6.60433 8.03005 6.99486 8.42058L10.58 12.0057L6.99486 15.5909C6.60433 15.9814 6.60433 16.6146 6.99486 17.0051C7.38538 17.3956 8.01855 17.3956 8.40907 17.0051L11.9942 13.4199L15.5794 17.0051C15.9699 17.3956 16.6031 17.3956 16.9936 17.0051C17.3841 16.6146 17.3841 15.9814 16.9936 15.5909L13.4084 12.0057L16.9936 8.42059C17.3841 8.03007 17.3841 7.3969 16.9936 7.00638C16.603 6.61585 15.9699 6.61585 15.5794 7.00638L11.9942 10.5915L8.40907 7.00636C8.01855 6.61584 7.38538 6.61584 6.99486 7.00636Z" fill="#fafafa"/>
                    </svg>
                </div>`;
    wrap.querySelector('.delete-btn').addEventListener('click', e => {
        e.stopPropagation();
        if (dbId != null) _dbDelete(dbId);
        wrap.remove();
        if (!previewArea.querySelectorAll('.image-wrapper').length) initialPlus.classList.remove('hidden');
        updateAddBtn();
        resizeTextarea();
    });
    wrap.querySelector('img').addEventListener('click', () => openFullscreen(src));
    previewArea.appendChild(wrap);
    updateAddBtn();
}

// ── Simple Fullscreen for preview images ──
const fullscreenOverlay = document.getElementById('fullscreen-overlay');
const fullscreenImg = document.getElementById('fullscreen-img');
document.getElementById('fullscreen-close').addEventListener('click', () => fullscreenOverlay.classList.remove('open'));
fullscreenOverlay.addEventListener('click', e => { if (e.target === fullscreenOverlay) fullscreenOverlay.classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') fullscreenOverlay.classList.remove('open'); });
function openFullscreen(src) { fullscreenImg.src = src; fullscreenOverlay.classList.add('open'); }

// Save to IndexedDB when user uploads, then render preview
async function handleNewUpload(src) {
    const id = await _dbSave(src);
    addPreview(src, id);
}

// Restore uploaded images from IndexedDB on page load
(async function restoreUploads() {
    try {
        const items = await _dbGetAll();
        if (items.length > 0) {
            initialPlus.classList.add('hidden');
            items.forEach(item => addPreview(item.src, item.id));
        }
    } catch (e) { /* ignore */ }
})();

function updateAddBtn() {
    document.querySelector('.add-more-btn')?.remove();
    if (previewArea.querySelectorAll('.image-wrapper').length > 0) {
        const btn = document.createElement('div');
        btn.className = 'add-more-btn';
        btn.innerHTML = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M14.2647 15.9377L12.5473 14.2346C11.758 13.4519 11.3633 13.0605 10.9089 12.9137C10.5092 12.7845 10.079 12.7845 9.67922 12.9137C9.22485 13.0605 8.83017 13.4519 8.04082 14.2346L4.04193 18.2622M14.2647 15.9377L14.606 15.5991C15.412 14.7999 15.8149 14.4003 16.2773 14.2545C16.6839 14.1262 17.1208 14.1312 17.5244 14.2688C17.9832 14.4253 18.3769 14.834 19.1642 15.6515L20 16.5001M14.2647 15.9377L18.22 19.9628M18.22 19.9628C17.8703 20 17.4213 20 16.8 20H7.2C6.07989 20 5.51984 20 5.09202 19.782C4.7157 19.5903 4.40973 19.2843 4.21799 18.908C4.12583 18.7271 4.07264 18.5226 4.04193 18.2622M18.22 19.9628C18.5007 19.9329 18.7175 19.8791 18.908 19.782C19.2843 19.5903 19.5903 19.2843 19.782 18.908C20 18.4802 20 17.9201 20 16.8V13M11 4H7.2C6.07989 4 5.51984 4 5.09202 4.21799C4.7157 4.40973 4.40973 4.71569 4.21799 5.09202C4 5.51984 4 6.0799 4 7.2V16.8C4 17.4466 4 17.9066 4.04193 18.2622M18 9V6M18 6V3M18 6H21M18 6H15" stroke="#fafafa" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="tooltip">Upload image</div>`;
        btn.onclick = () => fileInput.click();
        previewArea.appendChild(btn);
    }
}

// ── Detail Modal ──
const detailOverlay = document.getElementById('detail-overlay');
const detailImg = document.getElementById('detail-img');
const detailPrompt = document.getElementById('detail-prompt');
const detailRefs = document.getElementById('detail-refs');
const detailModel = document.getElementById('detail-model');
const detailType = document.getElementById('detail-type');
const detailRes = document.getElementById('detail-res');
const detailAspect = document.getElementById('detail-aspect');
let currentDetailItem = null; // track which grid-item is open

document.getElementById('detail-close').addEventListener('click', () => detailOverlay.classList.remove('open'));
detailOverlay.addEventListener('click', e => { if (e.target === detailOverlay) detailOverlay.classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') detailOverlay.classList.remove('open'); });

function openDetailModal(gridItem) {
    const img = gridItem.querySelector('img');
    if (!img) return;
    currentDetailItem = gridItem;

    // Image
    detailImg.src = img.src;

    // Prompt
    const prompt = gridItem.dataset.prompt || '';
    detailPrompt.textContent = prompt || 'No prompt available';

    // Reference images
    detailRefs.innerHTML = '';
    const refs = gridItem.dataset.refs ? JSON.parse(gridItem.dataset.refs) : [];
    if (refs.length > 0) {
        detailRefs.style.display = 'flex';
        refs.forEach(refSrc => {
            const refImg = document.createElement('img');
            refImg.src = refSrc;
            refImg.alt = 'ref';
            detailRefs.appendChild(refImg);
        });
    } else {
        detailRefs.style.display = 'none';
    }

    // Date
    let dateStr = '—';
    if (gridItem.dataset.createdAt) {
        const dateObj = new Date(parseInt(gridItem.dataset.createdAt, 10));
        dateStr = dateObj.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    }
    const createdEl = document.getElementById('detail-created');
    if (createdEl) createdEl.textContent = dateStr;

    // Metadata
    const modelDisplay = gridItem.dataset.model || '—';
    const rawModel = gridItem.dataset.modelId || '';
    let isEdit = false;
    if (rawModel) {
        isEdit = rawModel.includes('edit');
    } else {
        isEdit = modelDisplay.toLowerCase().includes('edit');
    }

    let tagHtml = '—';
    if (modelDisplay !== '—') {
        if (isEdit) {
            tagHtml = '<span class="tag tag-blue" style="font-size: 11px; padding: 2px 6px;">image-to-image</span>';
        } else {
            tagHtml = '<span class="tag tag-purple" style="font-size: 11px; padding: 2px 6px;">text-to-image</span>';
        }
    }

    detailModel.textContent = modelDisplay;
    if (detailType) {
        detailType.innerHTML = tagHtml;
    }
    detailRes.textContent = gridItem.dataset.resolution || '—';
    detailAspect.textContent = gridItem.dataset.aspect || '—';

    detailOverlay.classList.add('open');
}

// Copy prompt
document.getElementById('detail-copy').addEventListener('click', () => {
    const text = detailPrompt.textContent;
    if (text && text !== 'No prompt available') {
        navigator.clipboard.writeText(text).then(() => showToast('Prompt copied!'));
    }
});

// Use prompt
const detailUsePromptBtn = document.getElementById('detail-use-prompt');
if (detailUsePromptBtn) {
    detailUsePromptBtn.addEventListener('click', () => {
        const text = detailPrompt.textContent;
        if (text && text !== 'No prompt available') {
            const promptInput = document.getElementById('prompt-input');
            if (promptInput) {
                promptInput.value = text;
                if (typeof resizeTextarea === 'function') resizeTextarea();
            }
            detailOverlay.classList.remove('open');
            showToast('Prompt ready!');
        }
    });
}

// Download image
document.getElementById('detail-download').addEventListener('click', async () => {
    if (!detailImg.src) return;
    try {
        const res = await fetch(detailImg.src);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'generated-image.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Downloading...');
    } catch (e) {
        showToast('Download failed');
    }
});

// Delete image
document.getElementById('detail-delete').addEventListener('click', async () => {
    if (!currentDetailItem) return;
    const imgSrc = detailImg.src;

    // Remove from grid
    currentDetailItem.remove();
    detailOverlay.classList.remove('open');
    fillPlaceholders();
    showToast('Image deleted');

    // Try to delete from server
    try {
        const filename = imgSrc.split('/').pop();
        await fetch(`/api/images/${filename}`, { method: 'DELETE' });
    } catch (e) { /* silent */ }
});

// ── Stepper ──
let currentCount = parseInt(localStorage.getItem('fal_batch_count')) || 1;
const plusBtn = document.getElementById('plus-count');
const minusBtn = document.getElementById('minus-count');
function updateStepperUI() {
    document.getElementById('image-count').innerText = currentCount;
    plusBtn.classList.toggle('limit-reached', currentCount >= 4);
    minusBtn.classList.toggle('limit-reached', currentCount <= 1);
}
plusBtn.onclick = () => { if (currentCount < 4) { currentCount++; localStorage.setItem('fal_batch_count', currentCount); updateStepperUI(); } };
minusBtn.onclick = () => { if (currentCount > 1) { currentCount--; localStorage.setItem('fal_batch_count', currentCount); updateStepperUI(); } };
updateStepperUI();

// ── Model selector ──
const modelPill = document.getElementById('model-pill');
const modelPopup = document.getElementById('model-popup');
const modelDisplayName = document.getElementById('model-display-name');

modelPill.addEventListener('click', e => {
    if (e.target.closest('.model-option')) return;
    closeComboPopup();
    modelPill.classList.toggle('open');
    modelPopup.classList.toggle('open');
});

modelPopup.querySelectorAll('.model-option').forEach(opt => {
    opt.addEventListener('click', () => {
        modelPopup.querySelectorAll('.model-option').forEach(o => { o.classList.remove('selected'); o.querySelector('.model-check')?.remove(); });
        opt.classList.add('selected');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'model-check'); svg.setAttribute('width', '16'); svg.setAttribute('height', '16');
        svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none');
        svg.innerHTML = `<path d="M4 12.6111L8.92308 17.5L20 6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        opt.appendChild(svg);
        modelDisplayName.textContent = opt.dataset.display;
        localStorage.setItem('fal_model', opt.dataset.value);
        modelPill.classList.remove('open'); modelPopup.classList.remove('open');
    });
});

// ── Combo popup ──
const comboPopup = document.getElementById('combo-popup');
const aspectPill = document.getElementById('aspect-pill');
const resPill = document.getElementById('res-pill');
const toolbar = document.getElementById('toolbar');
let activeCombo = null, selectedAspect = localStorage.getItem('fal_aspect') || '9:16', selectedRes = localStorage.getItem('fal_res') || '2K';

const aspectOptions = [
    { value: 'Auto', display: 'Auto', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M10.5 3C11.8807 3 13 4.11929 13 5.5V10.5C13 11.8807 11.8807 13 10.5 13H5.5C4.11929 13 3 11.8807 3 10.5V5.5C3 4.11929 4.11929 3 5.5 3H10.5ZM5.5 4C4.67157 4 4 4.67157 4 5.5V10.5C4 11.3284 4.67157 12 5.5 12H10.5C11.3284 12 12 11.3284 12 10.5V5.5C12 4.67157 11.3284 4 10.5 4H5.5Z"/></svg>' },
    { value: '1:1', display: '1:1', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M10.5 3C11.8807 3 13 4.11929 13 5.5V10.5C13 11.8807 11.8807 13 10.5 13H5.5C4.11929 13 3 11.8807 3 10.5V5.5C3 4.11929 4.11929 3 5.5 3H10.5ZM5.5 4C4.67157 4 4 4.67157 4 5.5V10.5C4 11.3284 4.67157 12 5.5 12H10.5C11.3284 12 12 11.3284 12 10.5V5.5C12 4.67157 11.3284 4 10.5 4H5.5Z"/></svg>' },
    { value: '3:4', display: '3:4', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M13 12.5C13 13.8807 11.8807 15 10.5 15L4.5 15C3.11929 15 2 13.8807 2 12.5L2 3.5C2 2.11929 3.11929 1 4.5 1L10.5 1C11.8807 1 13 2.11929 13 3.5L13 12.5ZM12 3.5C12 2.67157 11.3284 2 10.5 2L4.5 2C3.67157 2 3 2.67157 3 3.5L3 12.5C3 13.3284 3.67157 14 4.5 14L10.5 14C11.3284 14 12 13.3284 12 12.5L12 3.5Z"/></svg>' },
    { value: '4:3', display: '4:3', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M12.5 3C13.8807 3 15 4.11929 15 5.5V11.5C15 12.8807 13.8807 14 12.5 14H3.5C2.11929 14 1 12.8807 1 11.5V5.5C1 4.11929 2.11929 3 3.5 3H12.5ZM3.5 4C2.67157 4 2 4.67157 2 5.5V11.5C2 12.3284 2.67157 13 3.5 13H12.5C13.3284 13 14 12.3284 14 11.5V5.5C14 4.67157 13.3284 4 12.5 4H3.5Z"/></svg>' },
    { value: '2:3', display: '2:3', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M13 12.5C13 13.8807 11.8807 15 10.5 15L4.5 15C3.11929 15 2 13.8807 2 12.5L2 3.5C2 2.11929 3.11929 1 4.5 1L10.5 1C11.8807 1 13 2.11929 13 3.5L13 12.5ZM12 3.5C12 2.67157 11.3284 2 10.5 2L4.5 2C3.67157 2 3 2.67157 3 3.5L3 12.5C3 13.3284 3.67157 14 4.5 14L10.5 14C11.3284 14 12 13.3284 12 12.5L12 3.5Z"/></svg>' },
    { value: '3:2', display: '3:2', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M12.5 3C13.8807 3 15 4.11929 15 5.5V11.5C15 12.8807 13.8807 14 12.5 14H3.5C2.11929 14 1 12.8807 1 11.5V5.5C1 4.11929 2.11929 3 3.5 3H12.5ZM3.5 4C2.67157 4 2 4.67157 2 5.5V11.5C2 12.3284 2.67157 13 3.5 13H12.5C13.3284 13 14 12.3284 14 11.5V5.5C14 4.67157 13.3284 4 12.5 4H3.5Z"/></svg>' },
    { value: '9:16', display: '9:16', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M10.7412 1.0127C12.002 1.14057 12.9863 2.20547 12.9863 3.5V12.5C12.9863 13.8806 11.8669 14.9998 10.4863 15H6.5C5.11938 14.9999 4 13.8806 4 12.5V3.5C4 2.11936 5.11938 1.00011 6.5 1H10.4863L10.7412 1.0127ZM6.5 2C5.67167 2.00011 5 2.67164 5 3.5V12.5C5 13.3284 5.67167 13.9999 6.5 14H10.4863C11.3146 13.9998 11.9863 13.3283 11.9863 12.5V3.5C11.9863 2.72348 11.3959 2.0848 10.6396 2.00781L10.4863 2H6.5Z"/></svg>' },
    { value: '16:9', display: '16:9', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M13.833 3.5C14.8454 3.5 15.6658 4.32064 15.666 5.33301V10.667C15.6658 11.6794 14.8454 12.5 13.833 12.5H3.16602C2.1539 12.4996 1.33318 11.6791 1.33301 10.667V5.33301C1.33318 4.32085 2.1539 3.50035 3.16602 3.5H13.833ZM3.16602 4.5C2.70619 4.50035 2.33318 4.87314 2.33301 5.33301V10.667C2.33318 11.1269 2.70619 11.4996 3.16602 11.5H13.833C14.2931 11.5 14.6658 11.1271 14.666 10.667V5.33301C14.6658 4.87292 14.2931 4.5 13.833 4.5H3.16602Z"/></svg>' },
    { value: '5:4', display: '5:4', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M12.5 3C13.8807 3 15 4.11929 15 5.5V11.5C15 12.8807 13.8807 14 12.5 14H3.5C2.11929 14 1 12.8807 1 11.5V5.5C1 4.11929 2.11929 3 3.5 3H12.5ZM3.5 4C2.67157 4 2 4.67157 2 5.5V11.5C2 12.3284 2.67157 13 3.5 13H12.5C13.3284 13 14 12.3284 14 11.5V5.5C14 4.67157 13.3284 4 12.5 4H3.5Z"/></svg>' },
    { value: '4:5', display: '4:5', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M13 12.5C13 13.8807 11.8807 15 10.5 15L4.5 15C3.11929 15 2 13.8807 2 12.5L2 3.5C2 2.11929 3.11929 1 4.5 1L10.5 1C11.8807 1 13 2.11929 13 3.5L13 12.5ZM12 3.5C12 2.67157 11.3284 2 10.5 2L4.5 2C3.67157 2 3 2.67157 3 3.5L3 12.5C3 13.3284 3.67157 14 4.5 14L10.5 14C11.3284 14 12 13.3284 12 12.5L12 3.5Z"/></svg>' },
    { value: '21:9', display: '21:9', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M13.833 3.5C14.8454 3.5 15.6658 4.32064 15.666 5.33301V10.667C15.6658 11.6794 14.8454 12.5 13.833 12.5H3.16602C2.1539 12.4996 1.33318 11.6791 1.33301 10.667V5.33301C1.33318 4.32085 2.1539 3.50035 3.16602 3.5H13.833ZM3.16602 4.5C2.70619 4.50035 2.33318 4.87314 2.33301 5.33301V10.667C2.33318 11.1269 2.70619 11.4996 3.16602 11.5H13.833C14.2931 11.5 14.6658 11.1271 14.666 10.667V5.33301C14.6658 4.87292 14.2931 4.5 13.833 4.5H3.16602Z"/></svg>' },
];
const resOptions = [{ value: '1K', display: '1K' }, { value: '2K', display: '2K' }, { value: '4K', display: '4K' }];
const checkSVG = `<svg class="popup-check" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 12.6111L8.92308 17.5L20 6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function positionComboPopup() {
    const tb = toolbar.getBoundingClientRect();
    const a = aspectPill.getBoundingClientRect();
    const r = resPill.getBoundingClientRect();
    comboPopup.style.left = (a.left - tb.left) + 'px';
    comboPopup.style.width = (r.right - a.left) + 'px';
}

function buildAspectContent() {
    return `<div class="popup-header">Aspect ratio</div>` + aspectOptions.map(o => `<div class="popup-option ${o.value === selectedAspect ? 'selected' : ''}" data-value="${o.value}"><span class="popup-option-icon">${o.icon}</span>${o.display}${o.value === selectedAspect ? checkSVG : ''}</div>`).join('');
}
function buildResContent() {
    return `<div class="popup-header">Select quality</div>` + resOptions.map(o => `<div class="popup-option ${o.value === selectedRes ? 'selected' : ''}" data-value="${o.value}">${o.display}${o.value === '4K' ? '<span style="font-size:11px;font-weight:700;color:#fc3465;background:rgba(252,52,101,0.15);padding:2px 6px;border-radius:6px;margin-left:8px;">2X</span>' : ''}${o.value === selectedRes ? checkSVG : ''}</div>`).join('');
}

function bindComboOptions() {
    comboPopup.querySelectorAll('.popup-option').forEach(opt => {
        opt.addEventListener('click', () => {
            const val = opt.dataset.value;
            if (activeCombo === 'aspect') {
                selectedAspect = val;
                localStorage.setItem('fal_aspect', val);
                document.getElementById('aspect-display-name').textContent = val;
                const found = aspectOptions.find(o => o.value === val);
                if (found) document.getElementById('aspect-icon').innerHTML = found.icon;
                comboPopup.innerHTML = buildAspectContent();
            } else {
                selectedRes = val;
                localStorage.setItem('fal_res', val);
                document.getElementById('res-display-name').textContent = val;
                comboPopup.innerHTML = buildResContent();
            }
            bindComboOptions();
            setTimeout(closeComboPopup, 120);
        });
    });
}

function openComboPopup(type) {
    activeCombo = type;
    positionComboPopup();
    comboPopup.innerHTML = type === 'aspect' ? buildAspectContent() : buildResContent();
    comboPopup.classList.add('open');
    bindComboOptions();
}
function closeComboPopup() { comboPopup.classList.remove('open'); activeCombo = null; }

aspectPill.addEventListener('click', () => { modelPill.classList.remove('open'); modelPopup.classList.remove('open'); activeCombo === 'aspect' ? closeComboPopup() : openComboPopup('aspect'); });
resPill.addEventListener('click', () => { modelPill.classList.remove('open'); modelPopup.classList.remove('open'); activeCombo === 'res' ? closeComboPopup() : openComboPopup('res'); });

document.addEventListener('click', e => {
    if (!e.target.closest('#toolbar') && !e.target.closest('#model-pill') && !e.target.closest('.profile-wrapper')) {
        closeComboPopup(); modelPill.classList.remove('open'); modelPopup.classList.remove('open');
        document.getElementById('profile-popup').classList.remove('open');
    }
});

// ── Profile dropdown & API Keys ──
const profileBtn = document.getElementById('profile-btn');
const profilePopup = document.getElementById('profile-popup');
const apiKeyList = document.getElementById('api-key-list');
const addApiKeyBtn = document.getElementById('add-api-key-btn');
const apiKeyDivider = document.getElementById('api-key-divider');
const providerBtns = document.querySelectorAll('.provider-btn');

// Load keys from localStorage on startup
let falApiKeys = JSON.parse(localStorage.getItem('fal_api_keys') || '[]');
let falActiveKeyIndex = parseInt(localStorage.getItem('fal_active_key_index') || '-1');

let activeProvider = 'fal'; // Default view

// Render on load if we have keys for the active provider
renderApiKeys();

// Expose active key for external use (dynamic based on current model not visible provider)
window.getActiveApiKey = function () {
    if (falActiveKeyIndex >= 0 && falActiveKeyIndex < falApiKeys.length) {
        return falApiKeys[falActiveKeyIndex];
    }
    return null;
};

// Handle Provider Switch Click
providerBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        providerBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeProvider = btn.dataset.provider;

        // Hide input area if switching
        document.getElementById('api-key-input-area').classList.remove('visible');
        const input = document.getElementById('api-key-input');
        input.value = '';
        input.placeholder = activeProvider === 'runpod' ? 'Paste your Runpod API key' : 'Paste your Fal-AI API key';

        renderApiKeys();
    });
});

function saveKeysToStorage() {
    localStorage.setItem('fal_api_keys', JSON.stringify(falApiKeys));
    localStorage.setItem('fal_active_key_index', falActiveKeyIndex.toString());
}

profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    profilePopup.classList.toggle('open');
    // Close other popups
    closeComboPopup();
    modelPill.classList.remove('open');
    modelPopup.classList.remove('open');
});

addApiKeyBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const currentKeys = falApiKeys;
    if (currentKeys.length >= 6) return;
    const inputArea = document.getElementById('api-key-input-area');
    const input = document.getElementById('api-key-input');
    inputArea.classList.toggle('visible');
    if (inputArea.classList.contains('visible')) {
        input.value = '';
        input.focus();
    }
});

// Clear input
document.getElementById('api-input-clear').addEventListener('click', (e) => {
    e.stopPropagation();
    const input = document.getElementById('api-key-input');
    input.value = '';
    document.getElementById('api-key-input-area').classList.remove('visible');
});

// Save key
document.getElementById('api-input-save').addEventListener('click', (e) => {
    e.stopPropagation();
    const input = document.getElementById('api-key-input');
    const key = input.value.trim();
    if (key) {
        falApiKeys.push(key);
        if (falActiveKeyIndex === -1) falActiveKeyIndex = 0;

        saveKeysToStorage();
        renderApiKeys();
        input.value = '';
        document.getElementById('api-key-input-area').classList.remove('visible');
    }
});

// Enter to save
document.getElementById('api-key-input').addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
        document.getElementById('api-input-save').click();
    }
});

function maskKey(key) {
    if (key.length <= 8) return '••••••••';
    return key.slice(0, 4) + '••••' + key.slice(-4);
}

function renderApiKeys() {
    apiKeyList.innerHTML = '';

    const currentKeys = falApiKeys;
    const currentIndex = falActiveKeyIndex;

    apiKeyDivider.style.display = currentKeys.length > 0 ? 'block' : 'none';
    addApiKeyBtn.classList.toggle('limit-reached', currentKeys.length >= 6);

    currentKeys.forEach((key, i) => {
        const item = document.createElement('div');
        item.className = 'api-key-item' + (i === currentIndex ? ' active' : '');
        item.innerHTML = `
                        <div class="api-key-icon">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" fill="#888" />
                                <path d="M7 12H2M12 2V7C12 9.76142 9.76142 12 7 12H12ZM17 12H22M12 22V17C12 14.2386 14.2386 12 17 12H12Z" stroke="#888" stroke-width="2" stroke-linecap="round" />
                            </svg>
                        </div>
                        <div class="api-key-info">
                            <div class="api-key-name">Fal-AI API Key ${i + 1}</div>
                            <div class="api-key-value">${maskKey(key)}</div>
                        </div>
                        <svg class="api-key-check" width="16" height="16" viewBox="0 0 24 24" fill="none" style="display: ${i === currentIndex ? 'block' : 'none'};">
                            <path d="M4 12.6111L8.92308 17.5L20 6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        <svg class="api-key-remove" width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <path d="M6 18L18 6M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        </svg>
                    `;

        // Click to set active
        item.addEventListener('click', (e) => {
            if (e.target.closest('.api-key-remove')) return;
            e.stopPropagation();
            falActiveKeyIndex = i;
            saveKeysToStorage();
            renderApiKeys();
        });

        // Click to remove
        item.querySelector('.api-key-remove').addEventListener('click', (e) => {
            e.stopPropagation();
            falApiKeys.splice(i, 1);
            if (falActiveKeyIndex === i) falActiveKeyIndex = falApiKeys.length > 0 ? 0 : -1;
            else if (falActiveKeyIndex > i) falActiveKeyIndex--;
            saveKeysToStorage();
            renderApiKeys();
        });

        apiKeyList.appendChild(item);
    });
}

// ── Generate: connect to backend ──
const genBtn = document.getElementById('gen-btn');
const sparkleSVG = `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M11.8525 4.21651L11.7221 3.2387C11.6906 3.00226 11.4889 2.82568 11.2504 2.82568C11.0118 2.82568 10.8102 3.00226 10.7786 3.23869L10.6483 4.21651C10.2658 7.0847 8.00939 9.34115 5.14119 9.72358L4.16338 9.85396C3.92694 9.88549 3.75037 10.0872 3.75037 10.3257C3.75037 10.5642 3.92694 10.7659 4.16338 10.7974L5.14119 10.9278C8.00938 11.3102 10.2658 13.5667 10.6483 16.4349L10.7786 17.4127C10.8102 17.6491 11.0118 17.8257 11.2504 17.8257C11.4889 17.8257 11.6906 17.6491 11.7221 17.4127L11.8525 16.4349C12.2349 13.5667 14.4913 11.3102 17.3595 10.9278L18.3374 10.7974C18.5738 10.7659 18.7504 10.5642 18.7504 10.3257C18.7504 10.0872 18.5738 9.88549 18.3374 9.85396L17.3595 9.72358C14.4913 9.34115 12.2349 7.0847 11.8525 4.21651Z"/><path d="M4.6519 14.7568L4.82063 14.2084C4.84491 14.1295 4.91781 14.0757 5.00037 14.0757C5.08292 14.0757 5.15582 14.1295 5.18010 14.2084L5.34883 14.7568C5.56525 15.4602 6.11587 16.0108 6.81925 16.2272L7.36762 16.3959C7.44652 16.4202 7.50037 16.4931 7.50037 16.5757C7.50037 16.6582 7.44652 16.7311 7.36762 16.7554L6.81926 16.9241C6.11587 17.1406 5.56525 17.6912 5.34883 18.3946L5.18010 18.9429C5.15582 19.0218 5.08292 19.0757 5.00037 19.0757C4.91781 19.0757 4.84491 19.0218 4.82063 18.9429L4.65191 18.3946C4.43548 17.6912 3.88486 17.1406 3.18147 16.9241L2.63311 16.7554C2.55421 16.7311 2.50037 16.6582 2.50037 16.5757C2.50037 16.4931 2.55421 16.4202 2.63311 16.3959L3.18148 16.2272C3.88486 16.0108 4.43548 15.4602 4.65190 14.7568Z"/></svg>`;
// ── Spinner builder ──
// ▸ TWEAK THESE to control the spinner look:
//   INNER_R  = distance from center to start of spoke (bigger = bigger hole in middle)
//   OUTER_R  = distance from center to end of spoke   (bigger = longer spokes outward)
//   THICKNESS = stroke width of each spoke
//   (spoke length = OUTER_R - INNER_R)
function buildSpinner(name, size, innerR, outerR, thickness, speed) {
    const spokes = 10, cx = 12, cy = 12;
    let lines = '';
    for (let i = 0; i < spokes; i++) {
        const angle = (i * 360 / spokes) * Math.PI / 180;
        const x1 = (cx + innerR * Math.sin(angle)).toFixed(1);
        const y1 = (cy - innerR * Math.cos(angle)).toFixed(1);
        const x2 = (cx + outerR * Math.sin(angle)).toFixed(1);
        const y2 = (cy - outerR * Math.cos(angle)).toFixed(1);
        const delay = (-(spokes - 1 - i) * speed / spokes).toFixed(2);
        lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="${thickness}" stroke-linecap="round" style="animation:${name} ${speed}s linear infinite;animation-delay:${delay}s"/>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><style>@keyframes ${name}{from{opacity:1}to{opacity:0.1}}</style>${lines}</svg>`;
}

// ── Generate button spinner (20px) ──
// ✏️  TWEAK THESE VALUES:
const GEN_INNER_R = 6;    // hole radius — increase to make center hole bigger
const GEN_OUTER_R = 10;    // outer radius — increase to make spokes reach further out
const GEN_THICKNESS = 2;   // spoke thickness
const spinnerSVG = buildSpinner('gen-spoke', 20, GEN_INNER_R, GEN_OUTER_R, GEN_THICKNESS, 1);

const MAX_PARALLEL = 8;
let activeGenerations = 0;
let isGenerating = false; // To prevent multiple clicks

// ── Status card spinner (14px) — uses same shape as Generate button ──
const statusSpinnerSVG = buildSpinner('status-spoke', 14, GEN_INNER_R, GEN_OUTER_R, GEN_THICKNESS, 0.8);

function createStatusCard(status) {
    const color = '#0d0d0d';
    const item = document.createElement('div');
    item.className = 'grid-item status-card';
    item.dataset.genStatus = status;
    item.dataset.id = Date.now() + Math.random();
    item.innerHTML = `
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='270' height='480'%3E%3Crect width='270' height='480' fill='${encodeURIComponent(color)}'/%3E%3C/svg%3E" style="background:${color};">
        <div class="status-overlay">
            <div class="status-pill status-${status}">
                ${statusSpinnerSVG}
                <span class="status-text">${status === 'queued' ? 'Queued' : 'Generating'}</span>
            </div>
            <button class="status-cancel" title="Cancel">
                <svg class="[&_path]:stroke-2" aria-hidden="true" width="20px" height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18.5407 5.45926C16.8668 3.78534 14.5543 2.75 12 2.75C6.89137 2.75 2.75 6.89137 2.75 12C2.75 14.5543 3.78534 16.8668 5.45926 18.5407M18.5407 5.45926C20.2147 7.13318 21.25 9.44568 21.25 12C21.25 17.1086 17.1086 21.25 12 21.25C9.44568 21.25 7.13318 20.2147 5.45926 18.5407M18.5407 5.45926L5.45926 18.5407" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path></svg>
            </button>
        </div>
        <div class="grid-hover-overlay"></div>
        <div class="grid-check">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                <path d="M4 12.6111L8.92308 17.5L20 6.5" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </div>`;
    item.addEventListener('click', () => toggleGridItem(item, item.dataset.id));
    return item;
}

function updateStatusCard(card, status) {
    card.dataset.genStatus = status;
    const pill = card.querySelector('.status-pill');
    if (!pill) return;

    pill.className = `status-pill status-${status}`;
    const cancelBtn = card.querySelector('.status-cancel');

    if (status === 'queued') {
        pill.innerHTML = `${statusSpinnerSVG}<span class="status-text">Queued</span>`;
    } else if (status === 'generating') {
        pill.innerHTML = `${statusSpinnerSVG}<span class="status-text">Generating</span>`;
    } else if (status === 'failed') {
        pill.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="status-text">Failed</span>`;
        if (cancelBtn) cancelBtn.style.display = 'none';
    } else if (status === 'nsfw') {
        pill.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="status-text">NSFW</span>`;
        if (cancelBtn) cancelBtn.style.display = 'none';
    } else if (status === 'cancelled') {
        pill.innerHTML = `<svg class="[&_path]:stroke-2" aria-hidden="true" width="20px" height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18.5407 5.45926C16.8668 3.78534 14.5543 2.75 12 2.75C6.89137 2.75 2.75 6.89137 2.75 12C2.75 14.5543 3.78534 16.8668 5.45926 18.5407M18.5407 5.45926C20.2147 7.13318 21.25 9.44568 21.25 12C21.25 17.1086 17.1086 21.25 12 21.25C9.44568 21.25 7.13318 20.2147 5.45926 18.5407M18.5407 5.45926L5.45926 18.5407" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path></svg><span class="status-text">Cancelled</span>`;
        if (cancelBtn) cancelBtn.style.display = 'none';
    }
}

function replaceStatusCardWithImages(card, imageUrls) {
    // Transfer metadata from status card
    const meta = {
        prompt: card.dataset.prompt || '',
        model: card.dataset.model || '',
        modelId: card.dataset.modelId || '',
        resolution: card.dataset.resolution || '',
        aspect: card.dataset.aspect || '',
        refs: card.dataset.refs ? JSON.parse(card.dataset.refs) : []
    };

    // Replace the first status card with an image
    if (imageUrls.length > 0) {
        const firstUrl = imageUrls[0];
        card.className = 'grid-item';
        delete card.dataset.genStatus;
        card.dataset.id = Date.now() + Math.random();
        if (meta.prompt) card.dataset.prompt = meta.prompt;
        if (meta.model) card.dataset.model = meta.model;
        if (meta.resolution) card.dataset.resolution = meta.resolution;
        if (meta.aspect) card.dataset.aspect = meta.aspect;
        if (meta.refs.length) card.dataset.refs = JSON.stringify(meta.refs);
        card.innerHTML = `
            <img src="${firstUrl}" style="background:#111;">
            <div class="grid-hover-overlay"></div>
            <div class="grid-check">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                    <path d="M4 12.6111L8.92308 17.5L20 6.5" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </div>`;
        card.addEventListener('click', () => toggleGridItem(card, card.dataset.id));
        card.querySelector('img').addEventListener('click', () => {
            if (!selectMode) openDetailModal(card);
        });
        card.querySelector('img').addEventListener('load', () => resizeMasonryItem(card));
    }

    // Add remaining images as new cards
    for (let i = imageUrls.length - 1; i >= 1; i--) {
        const newCard = createImageItem(imageUrls[i], meta);
        grid.prepend(newCard);
    }

    fillPlaceholders();
}

function updateGenButton() {
    if (activeGenerations <= 0) {
        activeGenerations = 0;
        isGenerating = false;
    }
}

genBtn.addEventListener('click', async () => {
    if (isGenerating) return;

    // ── Check parallel limit ──
    if (activeGenerations >= MAX_PARALLEL) {
        showToast("You've reached the limit of 8 parallel generations.");
        return;
    }

    // ── Collect values from UI ──
    const prompt = document.getElementById('prompt-input').value.trim();
    const selectedModel = document.querySelector('#model-popup .model-option.selected')?.dataset.value;
    // Check key based on the selected target model
    const apiKey = window.getActiveApiKey();
    if (!apiKey) {
        showToast("Please add a Fal-AI API key in the profile menu");
        return;
    }

    if (!prompt) {
        showToast('Prompt is required');
        return;
    }
    if (!selectedModel) {
        showToast('Please select a model');
        return;
    }

    // ── Collect uploaded image data URIs (for edit models) ──
    const imageDataUris = [];
    document.querySelectorAll('#preview-area .image-wrapper img').forEach(img => {
        if (img.src) imageDataUris.push(img.src);
    });

    // ── Build request body ──
    const payload = {
        model: modelName,
        prompt: prompt,
        num_images: currentCount,
        aspect_ratio: selectedAspect,
        resolution: selectedRes,
        api_key: apiKey,
    };

    // Only send image_urls for edit models
    if (selectedModel.endsWith('edit')) { // Both fal.ai and Runpod edit models end with "edit"
        if (imageDataUris.length === 0) {
            showToast('This is an image-to-image model. Upload at least one image first');
            return;
        }
        payload.image_urls = imageDataUris;
    }

    // ── Create status card immediately ──
    const statusCard = createStatusCard('queued');
    // Store metadata for the detail modal
    statusCard.dataset.prompt = prompt;
    statusCard.dataset.model = modelDisplayName.textContent;
    statusCard.dataset.modelId = selectedModel;
    statusCard.dataset.resolution = selectedRes;
    statusCard.dataset.aspect = selectedAspect;
    if (imageDataUris.length > 0) statusCard.dataset.refs = JSON.stringify(imageDataUris);
    grid.prepend(statusCard);
    fillPlaceholders();


    // ── Brief spinner feedback on Generate button (500ms) ──
    activeGenerations++;
    isGenerating = true;
    const iconEl = genBtn.querySelector('svg');
    if (iconEl) iconEl.outerHTML = spinnerSVG;
    setTimeout(() => {
        const currentIcon = genBtn.querySelector('svg');
        if (currentIcon) currentIcon.outerHTML = sparkleSVG;
        isGenerating = false;
    }, 500);

    let pollInterval; // Declare pollInterval here

    // ── Wire up cancel button IMMEDIATELY ──
    const cancelBtn = statusCard.querySelector('.status-cancel');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            // Disable button immediately to prevent double clicks
            cancelBtn.style.pointerEvents = 'none';
            cancelBtn.style.opacity = '0.5';

            const reqId = statusCard.dataset.requestId;
            if (!reqId) {
                // Canceled before fetch('/generate') returned — persist to disk
                showToast("Generation Cancelled");
                updateStatusCard(statusCard, 'cancelled');
                fetch('/save-status', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'cancelled' })
                }).catch(() => { });
                activeGenerations--;
                updateGenButton();
                return;
            }

            try {
                const cancelUrl = `/generate/${reqId}/cancel`;
                const cancelRes = await fetch(cancelUrl, { method: 'PUT' });
                const cancelData = await cancelRes.json();

                if (!cancelRes.ok || cancelData.error) {
                    showToast("Cannot be cancelled");
                    // Restore button if failed
                    cancelBtn.style.pointerEvents = 'auto';
                    cancelBtn.style.opacity = '1';
                } else {
                    showToast("Generation Cancelled");
                    updateStatusCard(statusCard, 'cancelled');
                    activeGenerations--;
                    updateGenButton();
                }
            } catch (err) {
                showToast("Cannot be cancelled");
                cancelBtn.style.pointerEvents = 'auto';
                cancelBtn.style.opacity = '1';
            }
        });
    }

    try {
        // ── Submit to queue ──
        const reqEndpoint = "/generate";
        const response = await fetch(reqEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        // If user cancelled while we were waiting for POST /generate
        if (statusCard.dataset.genStatus === 'cancelled') {
            if (response.ok && data.requestId) {
                // Tell backend to cancel the stray request
                const cancelUrl = `/generate/${data.requestId}/cancel`;
                fetch(cancelUrl, { method: 'PUT' }).catch(() => { });
            }
            return;
        }

        if (!response.ok) {
            updateStatusCard(statusCard, 'failed');
            showToast(data.error || 'Generation failed');
            activeGenerations--;
            updateGenButton();
            return;
        }

        const requestId = data.requestId;
        statusCard.dataset.requestId = requestId;

        // ── Start polling — fire first poll immediately, then every 2s ──
        pollStatus(requestId, statusCard, null);
        pollInterval = setInterval(() => pollStatus(requestId, statusCard, pollInterval), 2000);

    } catch (err) {
        updateStatusCard(statusCard, 'failed');
        showToast(err.message);
        console.error('[generate]', err);
        activeGenerations--;
        updateGenButton();
    }
});

const pollStatus = async (requestId, card, intervalId) => {
    // If card was removed (cancelled), stop polling
    if (!card.parentNode) {
        clearInterval(intervalId);
        return;
    }

    const statusURL = `/generate/${requestId}/status`;
    const resultURL = `/generate/${requestId}/result`;

    try {
        const res = await fetch(statusURL);
        const data = await res.json();

        if (data.status === 'IN_QUEUE') {
            updateStatusCard(card, 'queued');
        } else if (data.status === 'IN_PROGRESS') {
            updateStatusCard(card, 'generating');
        } else if (data.status === "COMPLETED") {
            clearInterval(intervalId);
            try {
                const resultRes = await fetch(resultURL);
                const resultData = await resultRes.json();

                if (!resultRes.ok) {
                    if (resultRes.status === 422) {
                        updateStatusCard(card, 'nsfw');
                        showToast('Generation flagged as NSFW');
                    } else {
                        updateStatusCard(card, 'failed');
                        showToast(resultData.error || 'Generation failed');
                    }
                } else if (resultData.images && resultData.images.length > 0) {
                    const urls = resultData.images.map(img => img.url);
                    replaceStatusCardWithImages(card, urls);
                } else {
                    updateStatusCard(card, 'failed');
                }
            } catch (resultErr) {
                updateStatusCard(card, 'failed');
                showToast('Failed to fetch result');
            }

            activeGenerations--;
            updateGenButton();
        } else if (data.status === "FAILED") {
            clearInterval(intervalId);
            throw new Error(data.error || 'Generation failed on provider');
        } else {
            // Unknown status - setInterval continues polling automatically
        }
    } catch (err) {
        clearInterval(intervalId);
        updateStatusCard(card, 'failed');
        activeGenerations--;
        updateGenButton();
    }
}

// ── Prompt persistence ──
const savedPrompt = localStorage.getItem('fal_prompt');
if (savedPrompt) {
    promptInput.value = savedPrompt;
    // Fix: Force resize calculation to reflect the retrieved long prompt text
    setTimeout(resizeTextarea, 0);
}
promptInput.addEventListener('input', () => {
    localStorage.setItem('fal_prompt', promptInput.value);
});

// ── Restore UI settings on load ──
(function restoreSettings() {
    // Restore model selection
    const savedModel = localStorage.getItem('fal_model');
    if (savedModel) {
        const modelOpt = document.querySelector(`#model-popup .model-option[data-value="${savedModel}"]`);
        if (modelOpt) {
            modelPopup.querySelectorAll('.model-option').forEach(o => { o.classList.remove('selected'); o.querySelector('.model-check')?.remove(); });
            modelOpt.classList.add('selected');
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('class', 'model-check'); svg.setAttribute('width', '16'); svg.setAttribute('height', '16');
            svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none');
            svg.innerHTML = `<path d="M4 12.6111L8.92308 17.5L20 6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
            modelOpt.appendChild(svg);
            modelDisplayName.textContent = modelOpt.dataset.display;
        }
    }

    // Restore aspect ratio display
    document.getElementById('aspect-display-name').textContent = selectedAspect;
    const foundAspect = aspectOptions.find(o => o.value === selectedAspect);
    if (foundAspect) document.getElementById('aspect-icon').innerHTML = foundAspect.icon;

    // Restore resolution display
    document.getElementById('res-display-name').textContent = selectedRes;
})();

// ── Grid Column Selector ──
(function initGridSelector() {
    const gridBtn = document.getElementById('grid-btn');
    const gridPopup = document.getElementById('grid-popup');
    const gridOptions = gridPopup.querySelectorAll('.combo-option');
    const gridDisplayName = document.getElementById('grid-display-name');
    const gridEl = document.querySelector('.masonry-grid');
    const GRID_KEY = 'fal_grid_cols';

    // Restore saved grid count
    const savedCols = localStorage.getItem(GRID_KEY) || '6';
    gridEl.style.setProperty('--grid-cols', savedCols);
    gridDisplayName.textContent = `Grid ${savedCols}`;
    gridOptions.forEach(o => {
        o.classList.toggle('selected', o.dataset.value === savedCols);
    });

    // Toggle dropdown
    gridBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Close other popups
        document.querySelectorAll('.model-popup.active, .aspect-popup.active, .res-popup.active, .profile-dropdown.open').forEach(p => {
            p.classList.remove('active', 'open');
        });
        gridPopup.classList.toggle('active');
        // Hide tooltip when popup is open
        if (gridPopup.classList.contains('active')) {
            gridBtn.classList.add('no-tooltip');
        } else {
            gridBtn.classList.remove('no-tooltip');
        }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!gridPopup.contains(e.target) && !gridBtn.contains(e.target)) {
            gridPopup.classList.remove('active');
            gridBtn.classList.remove('no-tooltip');
        }
    });

    // Select option
    gridOptions.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            gridOptions.forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            const cols = option.dataset.value;
            gridDisplayName.textContent = `Grid ${cols}`;
            gridEl.style.setProperty('--grid-cols', cols);
            localStorage.setItem(GRID_KEY, cols);
            gridPopup.classList.remove('active');
            fillPlaceholders();
        });
    });
})();

// ── Load saved images + restore active generations from server ──
(async function loadSavedImages() {
    try {
        const [imgRes, activeRes] = await Promise.all([
            fetch('/images').catch(() => null),
            fetch('/active').catch(() => null),
        ]);

        const imgData = imgRes && imgRes.ok ? await imgRes.json() : { images: [] };
        const activeData = activeRes && activeRes.ok ? await activeRes.json() : { activeIds: [] };
        const activeItems = activeData.activeIds || [];
        const images = imgData.images || [];

        if (images.length > 0 || activeItems.length > 0) {
            // Remove all placeholders first
            grid.querySelectorAll('.grid-item[data-placeholder]').forEach(p => p.remove());

            // 1. Restore active (queued/generating) cards and resume polling
            activeItems.forEach(item => {
                // item can be { id, model } (new format) or plain string (legacy)
                const reqId = typeof item === 'string' ? item : item.id;
                const model = typeof item === 'string' ? '' : (item.model || '');
                const isRunpod = model.includes('runpod');

                const card = createStatusCard('generating');
                card.dataset.requestId = reqId;
                grid.appendChild(card);
                activeGenerations++;

                // Resume polling with correct function and args
                const interval = setInterval(() => pollStatus(reqId, card, interval), 2000);
            });
            if (activeItems.length > 0) updateGenButton();

            // 2. Add saved historical items (images + terminal statuses)
            images.forEach(item => {
                if (item.type === 'status') {
                    const card = createStatusCard(item.status);
                    updateStatusCard(card, item.status);
                    if (item.filename) card.dataset.filename = item.filename;
                    const cancelBtn = card.querySelector('.status-cancel');
                    if (cancelBtn) cancelBtn.style.display = 'none';
                    grid.appendChild(card);
                } else {
                    grid.appendChild(createImageItem(item.url, {
                        prompt: item.prompt,
                        model: item.model,
                        resolution: item.resolution,
                        aspect: item.aspect,
                        refs: item.refs || []
                    }));
                }
            });

            fillPlaceholders();
        }
    } catch (e) {
        console.log('[load] No saved images or server not running');
    }
})();
