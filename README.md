# CloseLayers

An educational OpenLayers clone built with TypeScript and Canvas API.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## 📖 Basic Usage

```typescript
import { Map, TileLayer, OSMSource } from './src/index.ts';

const map = new Map({
  target: 'map-container',
  view: {
    center: { lat: 37.5529, lon: 127.0140 }, // Seoul
    zoom: 16
  },
  layers: [
    new TileLayer({
      source: new OSMSource()
    })
  ]
});
```

## ✨ Features

- ✅ Tile rendering with OSM
- ✅ Drag & pan interaction
- ✅ Zoom control
- ✅ Web Mercator projection
- ✅ TypeScript support
- ✅ Modular architecture

## 📁 Project Structure

```
src/
├── core/           # Map & View
├── layer/          # Layer classes
├── source/         # Tile sources
├── projection/     # Coordinate projections
├── renderer/       # Canvas renderer
├── interaction/    # User interactions
└── types/          # TypeScript types
```

## 📚 Documentation

See [PLAN.md](./PLAN.md) for detailed architecture and roadmap.

## 🎯 Learning Goals

This project demonstrates:
- Map projection systems
- Tile-based rendering
- Canvas API usage
- TypeScript architecture
- Asynchronous programming

## 📝 License

ISC
