// State structure
let appState = {
    map: {
        shape: 'rect',
        backgroundImage: '',
        zoom: 100,
        offsetX: 0,
        offsetY: 0
    },
    tokens: [],
    playerCards: [],
    nextTokenId: 1,
    nextPlayerCardId: 1
};

// DOM elements
const mapContainer = document.getElementById('map-container');
const mapCanvas = document.getElementById('map-canvas');
const mapBg = document.getElementById('map-bg');
const mapImage = document.getElementById('map-image');
const tokensLayer = document.getElementById('tokens-layer');
const playerCardsArea = document.getElementById('player-cards-area'); // Kept for reference but cards render on canvas

// Map panning
let isPanning = false;
let panStartX = 0;
let panStartY = 0;
let mapOffsetX = 0;
let mapOffsetY = 0;

// Current editing
let editingTokenId = null;
let editingPlayerCardId = null;

// Initialize
function init() {
    loadState();
    // Initialize map offset from state
    mapOffsetX = appState.map.offsetX || 0;
    mapOffsetY = appState.map.offsetY || 0;
    setupEventListeners();
    renderMap();
    renderTokens();
    renderPlayerCards();
    updateDMPanel();
}

// Event Listeners Setup
function setupEventListeners() {
    // Map panning
    mapContainer.addEventListener('mousedown', startPan);
    document.addEventListener('mousemove', pan);
    document.addEventListener('mouseup', stopPan);

    // DM Panel controls
    document.getElementById('map-shape').addEventListener('change', (e) => {
        appState.map.shape = e.target.value;
        renderMap();
        saveState();
    });

    document.getElementById('map-bg-image').addEventListener('change', (e) => {
        appState.map.backgroundImage = e.target.value;
        renderMap();
        saveState();
    });
    
    // File upload for background image
    const bgImageFileInput = document.createElement('input');
    bgImageFileInput.type = 'file';
    bgImageFileInput.accept = 'image/*';
    bgImageFileInput.style.display = 'none';
    bgImageFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                // Preserve map shape when uploading image
                const currentShape = appState.map.shape;
                appState.map.backgroundImage = event.target.result;
                appState.map.shape = currentShape; // Ensure shape doesn't change
                document.getElementById('map-bg-image').value = event.target.result;
                document.getElementById('map-shape').value = currentShape; // Update UI to match
                renderMap();
                saveState();
            };
            reader.readAsDataURL(file);
        }
    });
    document.body.appendChild(bgImageFileInput);
    
    const bgImageUploadBtn = document.createElement('button');
    bgImageUploadBtn.textContent = 'Upload Image';
    bgImageUploadBtn.type = 'button';
    bgImageUploadBtn.style.cssText = 'width: 100%; margin-top: 4px; padding: 6px; background: #4a90e2; border: none; color: white; border-radius: 3px; cursor: pointer; font-size: 12px;';
    bgImageUploadBtn.addEventListener('click', () => bgImageFileInput.click());
    document.getElementById('map-bg-image').parentElement.appendChild(bgImageUploadBtn);

    document.getElementById('map-zoom').addEventListener('input', (e) => {
        appState.map.zoom = parseInt(e.target.value);
        document.getElementById('zoom-value').textContent = appState.map.zoom;
        renderMap();
        saveState();
    });

    document.getElementById('reset-view').addEventListener('click', () => {
        appState.map.offsetX = 0;
        appState.map.offsetY = 0;
        appState.map.zoom = 100;
        document.getElementById('map-zoom').value = 100;
        document.getElementById('zoom-value').textContent = 100;
        renderMap();
        saveState();
    });

    document.getElementById('add-token').addEventListener('click', () => {
        addNewToken();
    });

    document.getElementById('add-player-card').addEventListener('click', () => {
        addNewPlayerCard();
    });

    document.getElementById('save-state').addEventListener('click', async () => {
        await exportState();
    });

    document.getElementById('load-state').addEventListener('click', () => {
        importState();
    });

    // Token editor modal
    document.getElementById('token-save-btn').addEventListener('click', saveToken);
    document.getElementById('token-delete-btn').addEventListener('click', deleteToken);
    document.getElementById('token-cancel-btn').addEventListener('click', closeTokenEditor);

    // Player card editor modal
    document.getElementById('player-save-btn').addEventListener('click', savePlayerCard);
    document.getElementById('player-delete-btn').addEventListener('click', deletePlayerCard);
    document.getElementById('player-cancel-btn').addEventListener('click', closePlayerCardEditor);
    
    // Player card image upload
    const playerImageFileInput = document.getElementById('player-image-file-input');
    const playerImageUploadBtn = document.getElementById('player-image-upload-btn');
    const playerImagePreview = document.getElementById('player-image-preview');
    const playerImagePreviewImg = document.getElementById('player-image-preview-img');
    
    playerImageUploadBtn.addEventListener('click', () => {
        playerImageFileInput.click();
    });
    
    playerImageFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file && editingPlayerCardId !== null) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const card = appState.playerCards.find(c => c.id === editingPlayerCardId);
                if (card) {
                    card.image = event.target.result;
                    playerImagePreviewImg.src = event.target.result;
                    playerImagePreview.style.display = 'block';
                }
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Player card rotation slider
    const playerRotationInput = document.getElementById('player-rotation-input');
    const playerRotationValue = document.getElementById('player-rotation-value');
    playerRotationInput.addEventListener('input', (e) => {
        const rotation = parseInt(e.target.value);
        playerRotationValue.textContent = rotation;
        // Update card rotation in real-time
        if (editingPlayerCardId !== null) {
            const card = appState.playerCards.find(c => c.id === editingPlayerCardId);
            if (card) {
                card.rotation = rotation;
                // Find and update the card element
                const cardElement = document.querySelector(`[data-card-id="${card.id}"]`);
                if (cardElement) {
                    cardElement.style.transform = `rotate(${rotation}deg)`;
                }
            }
        }
    });
}

// Map Panning
function startPan(e) {
    // Don't pan if clicking on tokens, player cards, or UI elements
    if (e.target.closest('.token') || 
        e.target.closest('.player-card') || 
        e.target.closest('#dm-panel') ||
        e.target.closest('#player-cards-area') ||
        e.target.closest('.modal')) return;
    isPanning = true;
    mapContainer.classList.add('dragging');
    panStartX = e.clientX - mapOffsetX;
    panStartY = e.clientY - mapOffsetY;
}

function pan(e) {
    if (!isPanning) return;
    mapOffsetX = e.clientX - panStartX;
    mapOffsetY = e.clientY - panStartY;
    appState.map.offsetX = mapOffsetX;
    appState.map.offsetY = mapOffsetY;
    renderMap();
}

function stopPan() {
    if (isPanning) {
        isPanning = false;
        mapContainer.classList.remove('dragging');
        saveState();
    }
}

// Map Rendering
function renderMap() {
    const zoom = appState.map.zoom / 100;
    const shape = appState.map.shape;
    
    // Apply zoom and offset
    mapCanvas.style.transform = `translate(${appState.map.offsetX}px, ${appState.map.offsetY}px) scale(${zoom})`;
    mapCanvas.style.transformOrigin = '0 0';
    
    // Get container dimensions
    const containerWidth = mapContainer.clientWidth;
    const containerHeight = mapContainer.clientHeight;
    const minDimension = Math.min(containerWidth, containerHeight);
    
    // Update map shape - simple circle or rectangle
    let mapBgCircle = document.getElementById('map-bg-circle');
    if (shape === 'circle') {
        // Hide rect
        if (mapBg) {
            mapBg.style.display = 'none';
        }
        // Create or update circle
        if (!mapBgCircle) {
            mapBgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            mapBgCircle.id = 'map-bg-circle';
            mapCanvas.insertBefore(mapBgCircle, mapImage);
        }
        // Simple circle: center at container center, radius is half of smallest dimension
        const centerX = containerWidth / 2;
        const centerY = containerHeight / 2;
        const radius = minDimension / 2;
        
        mapBgCircle.setAttribute('cx', centerX.toString());
        mapBgCircle.setAttribute('cy', centerY.toString());
        mapBgCircle.setAttribute('r', radius.toString());
        mapBgCircle.setAttribute('fill', 'url(#grid-pattern)');
        mapBgCircle.style.display = 'block';
        
        // Simple clipPath for the image
        let clipPath = document.getElementById('map-clip-circle');
        if (!clipPath) {
            clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
            clipPath.id = 'map-clip-circle';
            const clipCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            clipPath.appendChild(clipCircle);
            const defs = mapCanvas.querySelector('defs');
            defs.appendChild(clipPath);
        }
        const clipCircle = clipPath.querySelector('circle');
        clipCircle.setAttribute('cx', centerX.toString());
        clipCircle.setAttribute('cy', centerY.toString());
        clipCircle.setAttribute('r', radius.toString());
        
        mapImage.setAttribute('clip-path', 'url(#map-clip-circle)');
        mapImage.setAttribute('width', containerWidth.toString());
        mapImage.setAttribute('height', containerHeight.toString());
        mapImage.setAttribute('x', '0');
        mapImage.setAttribute('y', '0');
    } else {
        // Hide circle if it exists
        if (mapBgCircle) {
            mapBgCircle.style.display = 'none';
        }
        // Show rect
        if (mapBg) {
            mapBg.style.display = 'block';
            mapBg.removeAttribute('rx');
            mapBg.removeAttribute('ry');
        }
        mapImage.removeAttribute('clip-path');
        mapImage.setAttribute('width', containerWidth.toString());
        mapImage.setAttribute('height', containerHeight.toString());
        mapImage.setAttribute('x', '0');
        mapImage.setAttribute('y', '0');
    }
    
    // Update background image
    if (appState.map.backgroundImage) {
        mapImage.setAttribute('href', appState.map.backgroundImage);
        mapImage.style.display = 'block';
    } else {
        mapImage.style.display = 'none';
    }
}

// Token Management
function addNewToken() {
    const token = {
        id: appState.nextTokenId++,
        name: `Token ${appState.nextTokenId - 1}`,
        x: mapContainer.clientWidth / 2,
        y: mapContainer.clientHeight / 2,
        size: 50,
        icon: '👤',
        hp: 10,
        maxHp: 10,
        ac: 10,
        conditions: ''
    };
    appState.tokens.push(token);
    renderTokens();
    editToken(token.id);
    saveState();
}

function renderTokens() {
    // Only remove tokens, not player cards
    document.querySelectorAll('.token').forEach(token => {
        if (token.parentElement === tokensLayer) {
            token.remove();
        }
    });
    
    // Render tokens
    appState.tokens.forEach(token => {
        const tokenEl = createTokenElement(token);
        tokensLayer.appendChild(tokenEl);
    });
}

function createTokenElement(token) {
    const div = document.createElement('div');
    div.className = 'token';
    div.style.left = `${token.x}px`;
    div.style.top = `${token.y}px`;
    div.style.width = `${token.size}px`;
    div.style.height = `${token.size}px`;
    div.dataset.tokenId = token.id;
    
    const content = document.createElement('div');
    content.className = 'token-content';
    
    if (token.icon && token.icon.match(/^https?:\/\//)) {
        const img = document.createElement('img');
        img.src = token.icon;
        img.alt = token.name;
        content.appendChild(img);
    } else {
        content.textContent = token.icon || '👤';
    }
    
    div.appendChild(content);
    
    // Token label with AC
    const label = document.createElement('div');
    label.className = 'token-label';
    label.textContent = `${token.name} (HP: ${token.hp}/${token.maxHp}, AC: ${token.ac})`;
    div.appendChild(label);
    
    // HP bar like player cards
    const hpBarContainer = document.createElement('div');
    hpBarContainer.className = 'token-hp-bar-container';
    hpBarContainer.style.position = 'absolute';
    hpBarContainer.style.bottom = '-35px';
    hpBarContainer.style.left = '50%';
    hpBarContainer.style.transform = 'translateX(-50%)';
    hpBarContainer.style.width = `${token.size}px`;
    hpBarContainer.style.background = 'rgba(0, 0, 0, 0.8)';
    hpBarContainer.style.padding = '2px 4px';
    hpBarContainer.style.borderRadius = '3px';
    
    const hpBar = document.createElement('div');
    hpBar.className = 'token-hp-bar';
    hpBar.style.width = '100%';
    hpBar.style.height = '12px';
    hpBar.style.background = '#1a1a1a';
    hpBar.style.border = '1px solid #555';
    hpBar.style.borderRadius = '2px';
    hpBar.style.overflow = 'hidden';
    hpBar.style.marginTop = '2px';
    
    const hpBarFill = document.createElement('div');
    hpBarFill.className = 'token-hp-bar-fill';
    hpBarFill.style.height = '100%';
    hpBarFill.style.width = `${(token.hp / token.maxHp) * 100}%`;
    hpBarFill.style.background = token.hp / token.maxHp < 0.3 
        ? 'linear-gradient(90deg, #e24a4a, #f25a5a)'
        : 'linear-gradient(90deg, #4a90e2, #5aa0f2)';
    hpBarFill.style.transition = 'width 0.3s';
    
    hpBar.appendChild(hpBarFill);
    hpBarContainer.appendChild(hpBar);
    div.appendChild(hpBarContainer);
    
    // Make draggable
    makeDraggable(div, (x, y) => {
        token.x = x;
        token.y = y;
        saveState();
    });
    
    // Click to edit
    div.addEventListener('dblclick', () => editToken(token.id));
    div.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.token').forEach(t => t.classList.remove('selected'));
        div.classList.add('selected');
    });
    
    return div;
}

function makeDraggable(element, onMove) {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initialX = 0;
    let initialY = 0;
    
    element.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        e.preventDefault(); // Prevent map panning
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = element.getBoundingClientRect();
        initialX = rect.left;
        initialY = rect.top;
        element.style.cursor = 'grabbing';
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        const newX = initialX + deltaX;
        const newY = initialY + deltaY;
        
        // Constrain to map container
        const containerRect = mapContainer.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const minX = containerRect.left;
        const maxX = containerRect.right - elementRect.width;
        const minY = containerRect.top;
        const maxY = containerRect.bottom - elementRect.height;
        
        const constrainedX = Math.max(minX, Math.min(maxX, newX));
        const constrainedY = Math.max(minY, Math.min(maxY, newY));
        
        // Convert to container-relative coordinates
        const relativeX = constrainedX - containerRect.left;
        const relativeY = constrainedY - containerRect.top;
        
        element.style.left = `${relativeX}px`;
        element.style.top = `${relativeY}px`;
        
        if (onMove) {
            onMove(relativeX, relativeY);
        }
    });
    
    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            element.style.cursor = 'move';
        }
    });
}

function editToken(tokenId) {
    const token = appState.tokens.find(t => t.id === tokenId);
    if (!token) return;
    
    editingTokenId = tokenId;
    document.getElementById('token-name-input').value = token.name;
    document.getElementById('token-hp-input').value = token.hp;
    document.getElementById('token-max-hp-input').value = token.maxHp;
    document.getElementById('token-ac-input').value = token.ac;
    document.getElementById('token-size-input').value = token.size;
    document.getElementById('token-icon-input').value = token.icon;
    document.getElementById('token-conditions-input').value = token.conditions;
    
    document.getElementById('token-editor-modal').classList.add('active');
}

function saveToken() {
    if (editingTokenId === null) return;
    
    const token = appState.tokens.find(t => t.id === editingTokenId);
    if (!token) return;
    
    token.name = document.getElementById('token-name-input').value || 'Token';
    token.hp = parseInt(document.getElementById('token-hp-input').value) || 0;
    token.maxHp = parseInt(document.getElementById('token-max-hp-input').value) || 1;
    token.ac = parseInt(document.getElementById('token-ac-input').value) || 10;
    token.size = parseInt(document.getElementById('token-size-input').value) || 50;
    token.icon = document.getElementById('token-icon-input').value || '👤';
    token.conditions = document.getElementById('token-conditions-input').value || '';
    
    renderTokens();
    updateDMPanel();
    closeTokenEditor();
    saveState();
}

function deleteToken() {
    if (editingTokenId === null) return;
    appState.tokens = appState.tokens.filter(t => t.id !== editingTokenId);
    renderTokens();
    updateDMPanel();
    closeTokenEditor();
    saveState();
}

function closeTokenEditor() {
    editingTokenId = null;
    document.getElementById('token-editor-modal').classList.remove('active');
}

// Player Card Management
function addNewPlayerCard() {
    const card = {
        id: appState.nextPlayerCardId++,
        name: `Player ${appState.nextPlayerCardId - 1}`,
        x: mapContainer.clientWidth / 2 - 100,
        y: mapContainer.clientHeight / 2 - 75,
        width: 200,
        height: 150,
        hp: 20,
        maxHp: 20,
        ac: 15,
        conditions: '',
        image: '',
        rotation: 0
    };
    appState.playerCards.push(card);
    renderPlayerCards();
    editPlayerCard(card.id);
    saveState();
}

function renderPlayerCards() {
    // Remove all existing player cards from tokens layer
    document.querySelectorAll('.player-card').forEach(card => {
        if (card.parentElement === tokensLayer) {
            card.remove();
        }
    });
    
    // Render player cards on the canvas
    appState.playerCards.forEach(card => {
        const cardEl = createPlayerCardElement(card);
        tokensLayer.appendChild(cardEl);
    });
}

function createPlayerCardElement(card) {
    const div = document.createElement('div');
    div.className = 'player-card';
    div.style.position = 'absolute';
    // Ensure card has valid coordinates
    const x = card.x !== undefined ? card.x : (mapContainer.clientWidth / 2 - 100);
    const y = card.y !== undefined ? card.y : (mapContainer.clientHeight / 2 - 75);
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;
    div.style.width = `${card.width || 200}px`;
    div.style.height = `${card.height || 150}px`;
    div.dataset.cardId = card.id;
    
    // Update card state if coordinates were missing
    if (card.x === undefined) card.x = x;
    if (card.y === undefined) card.y = y;
    // Ensure image field exists
    if (card.image === undefined) card.image = '';
    // Ensure rotation field exists
    if (card.rotation === undefined) card.rotation = 0;
    
    // Apply rotation
    div.style.transform = `rotate(${card.rotation}deg)`;
    div.style.transformOrigin = 'center center';
    
    // Add background image that fills entire card
    if (card.image) {
        const img = document.createElement('img');
        img.className = 'player-card-bg-image';
        img.src = card.image;
        div.appendChild(img);
    } else {
        // Default background if no image
        div.style.background = '#333';
    }
    
    // Create overlay container for stats
    const overlay = document.createElement('div');
    overlay.className = 'player-card-overlay';
    
    // Header with name
    const header = document.createElement('div');
    header.className = 'player-card-header';
    header.textContent = card.name;
    overlay.appendChild(header);
    
    // Stats container
    const statsContainer = document.createElement('div');
    statsContainer.className = 'player-card-stats';
    
    // HP stat
    const hpStat = document.createElement('div');
    hpStat.className = 'player-card-stat';
    hpStat.innerHTML = `
        <div class="stat-label">HP</div>
        <div class="stat-value">${card.hp} / ${card.maxHp}</div>
        <div class="hp-bar">
            <div class="hp-bar-fill ${card.hp / card.maxHp < 0.3 ? 'low' : ''}" 
                 style="width: ${(card.hp / card.maxHp) * 100}%"></div>
        </div>
    `;
    statsContainer.appendChild(hpStat);
    
    // AC stat
    const acStat = document.createElement('div');
    acStat.className = 'player-card-stat';
    acStat.innerHTML = `
        <div class="stat-label">AC</div>
        <div class="stat-value">${card.ac}</div>
    `;
    statsContainer.appendChild(acStat);
    
    // Conditions stat
    if (card.conditions) {
        const conditionsStat = document.createElement('div');
        conditionsStat.className = 'player-card-stat';
        conditionsStat.innerHTML = `
            <div class="stat-label">Conditions</div>
            <div class="stat-value">${card.conditions}</div>
        `;
        statsContainer.appendChild(conditionsStat);
    }
    
    overlay.appendChild(statsContainer);
    div.appendChild(overlay);
    
    // Make draggable
    makeCardDraggable(div, (x, y) => {
        card.x = x;
        card.y = y;
        saveState();
    });
    
    // Make resizable
    makeCardResizable(div, (width, height) => {
        card.width = width;
        card.height = height;
        saveState();
    });
    
    // Click to edit - prevent map panning
    div.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        e.preventDefault();
        editPlayerCard(card.id);
    });
    div.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        // Update selection without re-rendering
        document.querySelectorAll('.player-card').forEach(c => {
            if (c !== div) c.classList.remove('selected');
        });
        document.querySelectorAll('.token').forEach(t => t.classList.remove('selected'));
        div.classList.add('selected');
    });
    
    // Prevent context menu on right click
    div.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    
    return div;
}

function makeCardDraggable(element, onMove) {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initialX = 0;
    let initialY = 0;
    
    element.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('player-card-resize-handle')) return;
        e.stopPropagation();
        e.preventDefault();
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = element.getBoundingClientRect();
        const containerRect = mapContainer.getBoundingClientRect();
        initialX = rect.left - containerRect.left;
        initialY = rect.top - containerRect.top;
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        const newX = initialX + deltaX;
        const newY = initialY + deltaY;
        
        // Constrain to map container
        const containerRect = mapContainer.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const minX = 0;
        const maxX = containerRect.width - elementRect.width;
        const minY = 0;
        const maxY = containerRect.height - elementRect.height;
        
        const constrainedX = Math.max(minX, Math.min(maxX, newX));
        const constrainedY = Math.max(minY, Math.min(maxY, newY));
        
        element.style.left = `${constrainedX}px`;
        element.style.top = `${constrainedY}px`;
        
        if (onMove) {
            onMove(constrainedX, constrainedY);
        }
    });
    
    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
        }
    });
}

function makeCardResizable(element, onResize) {
    const handle = document.createElement('div');
    handle.className = 'player-card-resize-handle';
    element.appendChild(handle);
    
    let isResizing = false;
    let startX = 0;
    let startY = 0;
    let startWidth = 0;
    let startHeight = 0;
    
    handle.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = element.offsetWidth;
        startHeight = element.offsetHeight;
        element.style.cursor = 'nwse-resize';
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isResizing) return;
        e.preventDefault();
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        const newWidth = Math.max(150, startWidth + deltaX);
        const newHeight = Math.max(100, startHeight + deltaY);
        
        element.style.width = `${newWidth}px`;
        element.style.height = `${newHeight}px`;
        
        if (onResize) {
            onResize(newWidth, newHeight);
        }
    });
    
    document.addEventListener('mouseup', () => {
        if (isResizing) {
            isResizing = false;
            element.style.cursor = 'move';
        }
    });
}

function editPlayerCard(cardId) {
    const card = appState.playerCards.find(c => c.id === cardId);
    if (!card) return;
    
    editingPlayerCardId = cardId;
    document.getElementById('player-name-input').value = card.name;
    document.getElementById('player-hp-input').value = card.hp;
    document.getElementById('player-max-hp-input').value = card.maxHp;
    document.getElementById('player-ac-input').value = card.ac;
    document.getElementById('player-conditions-input').value = card.conditions || '';
    
    // Show image preview if exists
    const previewDiv = document.getElementById('player-image-preview');
    const previewImg = document.getElementById('player-image-preview-img');
    if (card.image) {
        previewImg.src = card.image;
        previewDiv.style.display = 'block';
    } else {
        previewDiv.style.display = 'none';
    }
    
    document.getElementById('player-card-editor-modal').classList.add('active');
}

function savePlayerCard() {
    if (editingPlayerCardId === null) return;
    
    const card = appState.playerCards.find(c => c.id === editingPlayerCardId);
    if (!card) return;
    
    card.name = document.getElementById('player-name-input').value || 'Player';
    card.hp = parseInt(document.getElementById('player-hp-input').value) || 0;
    card.maxHp = parseInt(document.getElementById('player-max-hp-input').value) || 1;
    card.ac = parseInt(document.getElementById('player-ac-input').value) || 10;
    card.conditions = document.getElementById('player-conditions-input').value || '';
    card.rotation = parseInt(document.getElementById('player-rotation-input').value) || 0;
    // Image is saved when file is uploaded, so we keep existing image if no new one was uploaded
    
    renderPlayerCards();
    updateDMPanel();
    closePlayerCardEditor();
    saveState();
}

function deletePlayerCard() {
    if (editingPlayerCardId === null) return;
    appState.playerCards = appState.playerCards.filter(c => c.id !== editingPlayerCardId);
    renderPlayerCards();
    updateDMPanel();
    closePlayerCardEditor();
    saveState();
}

function closePlayerCardEditor() {
    editingPlayerCardId = null;
    document.getElementById('player-card-editor-modal').classList.remove('active');
}

// DM Panel Updates
function updateDMPanel() {
    // Update map controls to reflect current state
    document.getElementById('map-shape').value = appState.map.shape;
    document.getElementById('map-bg-image').value = appState.map.backgroundImage || '';
    document.getElementById('map-zoom').value = appState.map.zoom;
    document.getElementById('zoom-value').textContent = appState.map.zoom;
    
    // Update token list
    const tokenList = document.getElementById('token-list');
    tokenList.innerHTML = '';
    appState.tokens.forEach(token => {
        const item = document.createElement('div');
        item.className = 'token-item';
        item.textContent = `${token.name} (${token.hp}/${token.maxHp} HP)`;
        item.addEventListener('click', () => editToken(token.id));
        tokenList.appendChild(item);
    });
    
    // Update player card list
    const playerCardList = document.getElementById('player-card-list');
    playerCardList.innerHTML = '';
    appState.playerCards.forEach(card => {
        const item = document.createElement('div');
        item.className = 'player-card-item';
        item.textContent = `${card.name} (${card.hp}/${card.maxHp} HP)`;
        item.addEventListener('click', () => editPlayerCard(card.id));
        playerCardList.appendChild(item);
    });
}

// State Persistence
function saveState() {
    try {
        // Save to localStorage
        localStorage.setItem('dnd-projector-state', JSON.stringify(appState));
    } catch (error) {
        console.error('Error saving state:', error);
    }
}

function loadState() {
    try {
        const saved = localStorage.getItem('dnd-projector-state');
        if (saved) {
            const data = JSON.parse(saved);
            appState = { ...appState, ...data };
            // Ensure IDs are set
            if (!appState.nextTokenId || appState.nextTokenId < 1) {
                const maxTokenId = appState.tokens.length > 0 
                    ? Math.max(...appState.tokens.map(t => t.id || 0))
                    : 0;
                appState.nextTokenId = Math.max(1, maxTokenId) + 1;
            }
            if (!appState.nextPlayerCardId || appState.nextPlayerCardId < 1) {
                const maxCardId = appState.playerCards.length > 0
                    ? Math.max(...appState.playerCards.map(c => c.id || 0))
                    : 0;
                appState.nextPlayerCardId = Math.max(1, maxCardId) + 1;
            }
        }
    } catch (error) {
        console.error('Error loading state:', error);
    }
}

function downloadFile(blob, filename) {
    return new Promise((resolve, reject) => {
        try {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.style.display = 'none';
            link.href = url;
            link.download = filename;
            link.setAttribute('download', filename);
            
            // Add to DOM, click, then remove
            document.body.appendChild(link);
            
            // Use both click and programmatic download
            if (typeof link.click === 'function') {
                link.click();
            } else {
                // Fallback for older browsers
                const event = new MouseEvent('click', {
                    view: window,
                    bubbles: true,
                    cancelable: true
                });
                link.dispatchEvent(event);
            }
            
            // Clean up after a delay
            setTimeout(() => {
                if (document.body.contains(link)) {
                    document.body.removeChild(link);
                }
                URL.revokeObjectURL(url);
                resolve();
            }, 200);
        } catch (error) {
            reject(error);
        }
    });
}

async function exportState() {
    try {
        console.log('Starting export...');
        
        // Create export data with image references instead of base64
        const exportData = JSON.parse(JSON.stringify(appState));
        const imageFiles = [];
        
        // Extract map background image
        if (exportData.map.backgroundImage && exportData.map.backgroundImage.startsWith('data:')) {
            const imageData = exportData.map.backgroundImage;
            const mimeMatch = imageData.match(/data:([^;]+);base64,(.+)/);
            if (mimeMatch) {
                const mimeType = mimeMatch[1];
                const base64Data = mimeMatch[2];
                const extension = mimeType.split('/')[1] || 'png';
                const filename = `map-background.${extension}`;
                exportData.map.backgroundImage = `images/${filename}`;
                imageFiles.push({ filename, base64Data, mimeType });
                console.log('Found map background image:', filename);
            }
        }
        
        // Extract player card images
        exportData.playerCards.forEach((card, index) => {
            if (card.image && card.image.startsWith('data:')) {
                const imageData = card.image;
                const mimeMatch = imageData.match(/data:([^;]+);base64,(.+)/);
                if (mimeMatch) {
                    const mimeType = mimeMatch[1];
                    const base64Data = mimeMatch[2];
                    const extension = mimeType.split('/')[1] || 'png';
                    const filename = `player-card-${card.id || index}.${extension}`;
                    card.image = `images/${filename}`;
                    imageFiles.push({ filename, base64Data, mimeType });
                    console.log('Found player card image:', filename);
                }
            }
        });
        
        console.log(`Total files to export: 1 JSON + ${imageFiles.length} images`);
        
        // Export JSON file first
        const jsonStr = JSON.stringify(exportData, null, 2);
        const jsonBlob = new Blob([jsonStr], { 
            type: 'application/json;charset=utf-8'
        });
        
        console.log('Downloading JSON file...');
        await downloadFile(jsonBlob, 'dnd-projector-state.json');
        console.log('JSON file downloaded');
        
        // Export all images as separate files with delays
        if (imageFiles.length > 0) {
            console.log('Waiting before image downloads...');
            // Wait longer before starting image downloads
            await new Promise(resolve => setTimeout(resolve, 800));
            
            for (let i = 0; i < imageFiles.length; i++) {
                const imgFile = imageFiles[i];
                console.log(`Downloading image ${i + 1}/${imageFiles.length}: ${imgFile.filename}`);
                
                try {
                    // Convert base64 to blob
                    const byteCharacters = atob(imgFile.base64Data);
                    const byteNumbers = new Array(byteCharacters.length);
                    for (let j = 0; j < byteCharacters.length; j++) {
                        byteNumbers[j] = byteCharacters.charCodeAt(j);
                    }
                    const byteArray = new Uint8Array(byteNumbers);
                    const imageBlob = new Blob([byteArray], { type: imgFile.mimeType });
                    
                    await downloadFile(imageBlob, imgFile.filename);
                    console.log(`Successfully downloaded: ${imgFile.filename}`);
                    
                    // Wait between downloads to avoid browser blocking
                    if (i < imageFiles.length - 1) {
                        await new Promise(resolve => setTimeout(resolve, 800));
                    }
                } catch (imgError) {
                    console.error(`Error downloading image ${imgFile.filename}:`, imgError);
                    // Continue with other images even if one fails
                }
            }
        }
        
        const message = `Export complete!\n\nExported:\n✓ dnd-projector-state.json\n${imageFiles.length > 0 ? `✓ ${imageFiles.length} image file(s)\n\nIMPORTANT:\n1. Create an "images" folder\n2. Move all image files into the "images" folder\n3. Keep the JSON file in the parent folder\n\nCheck your browser's download folder if files didn't appear.` : '\nNo images to export.'}`;
        setTimeout(() => {
            alert(message);
            console.log('Export completed successfully');
        }, 1500);
    } catch (error) {
        console.error('Error exporting state:', error);
        console.error('Stack trace:', error.stack);
        alert('Error exporting state: ' + error.message + '\n\nCheck browser console (F12) for details.');
    }
}

function importState() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                let jsonText = event.target.result;
                // Remove BOM if present
                if (jsonText.charCodeAt(0) === 0xFEFF) {
                    jsonText = jsonText.slice(1);
                }
                const data = JSON.parse(jsonText);
                
                // Check if images need to be loaded from files
                const needsImageLoad = data.map.backgroundImage?.startsWith('images/') || 
                                     data.playerCards.some(c => c.image?.startsWith('images/'));
                
                if (needsImageLoad) {
                    const loadImages = confirm(
                        'This export uses separate image files.\n\n' +
                        'Please ensure image files are in an "images" folder relative to this HTML file.\n\n' +
                        'Click OK to continue loading (images will be loaded from files if available).'
                    );
                    
                    if (loadImages) {
                        // Try to load images from files
                        await loadImagesFromFiles(data);
                    } else {
                        // Keep file paths, user will need to provide images
                        alert('Note: Image files need to be in an "images" folder for images to display.');
                    }
                }
                
                appState = { ...appState, ...data };
                // Ensure IDs are set
                if (!appState.nextTokenId || appState.nextTokenId < 1) {
                    const maxTokenId = appState.tokens.length > 0 
                        ? Math.max(...appState.tokens.map(t => t.id || 0))
                        : 0;
                    appState.nextTokenId = Math.max(1, maxTokenId) + 1;
                }
                if (!appState.nextPlayerCardId || appState.nextPlayerCardId < 1) {
                    const maxCardId = appState.playerCards.length > 0
                        ? Math.max(...appState.playerCards.map(c => c.id || 0))
                        : 0;
                    appState.nextPlayerCardId = Math.max(1, maxCardId) + 1;
                }
                // Update map offset
                mapOffsetX = appState.map.offsetX || 0;
                mapOffsetY = appState.map.offsetY || 0;
                // Save to localStorage
                saveState();
                // Re-render everything
                renderMap();
                renderTokens();
                renderPlayerCards();
                updateDMPanel();
            } catch (error) {
                alert('Error importing state: ' + error.message);
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

async function loadImagesFromFiles(data) {
    // Try to load map background image
    if (data.map.backgroundImage && data.map.backgroundImage.startsWith('images/')) {
        try {
            const response = await fetch(data.map.backgroundImage);
            if (response.ok) {
                const blob = await response.blob();
                const reader = new FileReader();
                reader.onload = (e) => {
                    data.map.backgroundImage = e.target.result;
                };
                reader.readAsDataURL(blob);
                // Wait a bit for the async operation
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        } catch (error) {
            console.warn('Could not load map background image:', error);
        }
    }
    
    // Try to load player card images
    for (const card of data.playerCards) {
        if (card.image && card.image.startsWith('images/')) {
            try {
                const response = await fetch(card.image);
                if (response.ok) {
                    const blob = await response.blob();
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        card.image = e.target.result;
                    };
                    reader.readAsDataURL(blob);
                    await new Promise(resolve => setTimeout(resolve, 50));
                }
            } catch (error) {
                console.warn('Could not load player card image:', card.image, error);
            }
        }
    }
}

// Initialize on load
init();

