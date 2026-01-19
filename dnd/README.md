# D&D Projector App

A simple, offline tabletop D&D projector application for displaying maps, tokens, and player information on a projector screen.

## Features

- **Map Canvas**: SVG-based map with configurable background images, zoom, and pan
- **Tokens**: Drag-and-drop tokens with HP, AC, conditions, and custom icons
- **Player Cards**: Draggable and resizable player cards showing stats outside the map area
- **DM Control Panel**: Full control over map configuration, tokens, and player cards
- **Persistence**: Automatic save/load to local JSON file

## Quick Start

1. **Open `index.html`** directly in your web browser
   - Double-click the file, or
   - Right-click → Open with → Your browser

That's it! No server, no build tools, no dependencies, no setup required. Works completely offline!

## Usage

### Map Controls
- **Pan**: Click and drag on the map canvas
- **Zoom**: Use the zoom slider in the DM panel
- **Background Image**: Enter an image URL in the DM panel (supports local files or web URLs)
- **Map Shape**: Toggle between rectangle and circle

### Tokens
- **Add Token**: Click "Add Token" in the DM panel
- **Move Token**: Click and drag tokens on the map
- **Edit Token**: Double-click a token or click it in the token list
- **Delete Token**: Open the editor and click "Delete"

### Player Cards
- **Add Player Card**: Click "Add Player Card" in the DM panel
- **Move Card**: Click and drag player cards
- **Resize Card**: Drag the resize handle (bottom-right corner)
- **Edit Card**: Double-click a card or click it in the player card list

### Saving
- **Auto-save**: State is automatically saved to browser localStorage on every change
- **Export**: Click "Export JSON File" to download your state as a JSON file
- **Import**: Click "Import JSON File" to load a previously exported state
- State persists in your browser between sessions automatically

## Architecture

### State Structure

The application state is stored in a JSON file with the following structure:

```json
{
  "map": {
    "shape": "rect" | "circle",
    "backgroundImage": "string (URL or path)",
    "zoom": 100,
    "offsetX": 0,
    "offsetY": 0
  },
  "tokens": [
    {
      "id": 1,
      "name": "Token Name",
      "x": 100,
      "y": 100,
      "size": 50,
      "icon": "👤" | "image URL",
      "hp": 10,
      "maxHp": 10,
      "ac": 10,
      "conditions": "string"
    }
  ],
  "playerCards": [
    {
      "id": 1,
      "name": "Player Name",
      "x": 0,
      "y": 0,
      "width": 200,
      "height": 150,
      "hp": 20,
      "maxHp": 20,
      "ac": 15,
      "conditions": "string"
    }
  ],
  "nextTokenId": 1,
  "nextPlayerCardId": 1
}
```

### Component Structure

- **index.html**: Main UI structure with DM panel, map container, and player cards area
- **style.css**: All styling with dark theme optimized for projector displays
- **script.js**: Core application logic:
  - State management
  - Map rendering and panning
  - Token drag-and-drop
  - Player card drag-and-resize
  - Modal editors
  - localStorage persistence (auto-save)
  - JSON file export/import

### Persistence Logic

1. **Auto-save**: Every user action (move, edit, add, delete) triggers `saveState()` which saves to browser localStorage
2. **Auto-load**: On app initialization, `loadState()` reads from localStorage
3. **Export/Import**: Users can export state to a JSON file and import it back
4. **Error Handling**: If no saved state exists, default state is used

### Key Design Decisions

1. **Plain JavaScript**: No frameworks for simplicity and easy modification
2. **SVG for Map**: Scalable and supports both rectangular and circular maps
3. **Absolute Positioning**: Tokens and cards use absolute positioning for precise placement
4. **Event Delegation**: Drag handlers attached at document level to handle mouse events outside elements
5. **Modal Editors**: Separate modals for token and player card editing to keep UI clean
6. **State-driven Rendering**: All UI updates happen through state changes, ensuring consistency

## File Structure

```
.
├── index.html          # Main HTML structure
├── style.css           # All styling
├── script.js           # Application logic
├── state.json          # Example state file (optional)
└── README.md           # This file
```

**Note**: State is stored in browser localStorage, not in a file. Use Export/Import to backup/restore state as JSON files.

## Future Improvements

### Potential Features
- **Fog of War**: Mask areas of the map that players shouldn't see
- **Grid Overlay**: Toggleable grid for alignment and measurement
- **Multiplayer**: WebSocket support for remote players to view (read-only)
- **Token Templates**: Pre-configured token types (goblin, dragon, etc.)
- **Initiative Tracker**: Built-in turn order management
- **Dice Roller**: Integrated dice rolling with results display
- **Notes**: Sticky notes or annotations on the map
- **Export/Import**: Save multiple campaign states
- **Keyboard Shortcuts**: Quick actions for common DM tasks
- **Measurement Tool**: Ruler for distance measurement on grid

### Technical Improvements
- **Offline-first**: Service Worker for true offline operation without server
- **Local Storage Fallback**: Use localStorage if server unavailable
- **Image Caching**: Cache background images locally
- **Performance**: Optimize rendering for large numbers of tokens
- **Accessibility**: Keyboard navigation and screen reader support

## Troubleshooting

**State not saving**: Check browser console for errors. Ensure localStorage is enabled in your browser.

**Images not loading**: 
- For web images: Ensure URLs are accessible and CORS-enabled
- For local files: Use relative paths (e.g., `images/map.jpg`) and open HTML file via `file://` protocol, or use a local web server

**Tokens not moving**: Check browser console for JavaScript errors. Ensure you're clicking and dragging the token itself, not the label.

**File won't open**: Some browsers restrict local file access. If `index.html` doesn't work when opened directly, try:
- Chrome: Use `--allow-file-access-from-files` flag
- Or use a simple local server: `python -m http.server 8000` (Python 3) or `npx http-server` (Node.js)

## License

MIT License - feel free to modify and use as needed.

