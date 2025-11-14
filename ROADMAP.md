# CloseLayers - Phase별 상세 개발 계획

## Phase 1: 기본 인터랙션 강화 (난이도: ⭐⭐☆☆☆)

**예상 소요 시간**: 2-3일
**목표**: 사용자 경험 개선을 위한 기본적인 인터랙션 추가

### 1.1 마우스 휠 줌 (MouseWheelZoom)

**파일**: `src/interaction/MouseWheelZoom.ts`

**구현 내용**:
- 마우스 휠 이벤트 감지 (`wheel` event)
- 스크롤 방향에 따라 줌 인/아웃
- 마우스 위치 기준으로 줌 (중요!)

**핵심 로직**:
```typescript
// 마우스 포인터 위치를 중심으로 줌
handleWheel(event: WheelEvent) {
  const delta = event.deltaY > 0 ? -1 : 1; // 줌 방향
  const mousePos = [event.offsetX, event.offsetY]; // 마우스 위치

  // 1. 마우스 위치의 지리 좌표 계산
  // 2. 줌 레벨 변경
  // 3. 새 줌 레벨에서 같은 지리 좌표가 마우스 위치에 오도록 중심 이동
}
```

**필요한 작업**:
- [ ] `MouseWheelZoom.ts` 클래스 생성
- [ ] Map 클래스에 interaction 등록 메서드 추가
- [ ] View에 마우스 위치 기준 줌 메서드 추가
- [ ] 휠 속도 조절 옵션 (delta multiplier)

**예상 난이도**: ⭐⭐☆☆☆

---

### 1.2 더블 클릭 줌 (DoubleClickZoom)

**파일**: `src/interaction/DoubleClickZoom.ts`

**구현 내용**:
- `dblclick` 이벤트 감지
- 클릭 위치 중심으로 1단계 줌 인
- Shift + 더블클릭 시 줌 아웃 옵션

**핵심 로직**:
```typescript
handleDoubleClick(event: MouseEvent) {
  const zoomIn = !event.shiftKey;
  const clickPos = [event.offsetX, event.offsetY];

  // 클릭 위치 기준으로 줌
  this.map.getView().zoomToPoint(clickPos, zoomIn ? 1 : -1);
}
```

**필요한 작업**:
- [ ] `DoubleClickZoom.ts` 클래스 생성
- [ ] 더블 클릭 이벤트 핸들러
- [ ] 드래그와 충돌 방지 로직

**예상 난이도**: ⭐☆☆☆☆

---

### 1.3 줌 애니메이션 (Smooth Zoom)

**파일**: `src/animation/Zoom.ts`

**구현 내용**:
- requestAnimationFrame을 사용한 부드러운 줌
- Easing function (ease-out) 적용
- 애니메이션 중 인터랙션 제어

**핵심 로직**:
```typescript
class ZoomAnimation {
  animate(startZoom: number, endZoom: number, duration: number) {
    const startTime = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = this.easeOut(progress);

      const currentZoom = startZoom + (endZoom - startZoom) * easedProgress;
      this.view.setZoom(currentZoom);

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  }

  easeOut(t: number): number {
    return 1 - Math.pow(1 - t, 3); // cubic ease-out
  }
}
```

**필요한 작업**:
- [ ] `animation/Zoom.ts` 애니메이션 클래스
- [ ] Easing 함수 모음 (`animation/Easing.ts`)
- [ ] View에서 소수점 줌 레벨 지원
- [ ] 애니메이션 중 렌더링 최적화

**예상 난이도**: ⭐⭐⭐☆☆

---

### 1.4 패닝 애니메이션 (Smooth Pan)

**파일**: `src/animation/Pan.ts`

**구현 내용**:
- 중심점 이동 시 부드러운 애니메이션
- 관성(Inertia) 효과 (드래그 후 속도 유지)

**핵심 로직**:
```typescript
class PanAnimation {
  // 드래그 속도 계산
  calculateVelocity(points: Array<{x: number, y: number, time: number}>) {
    // 최근 100ms 동안의 이동 거리로 속도 계산
  }

  // 관성 애니메이션
  applyInertia(velocity: {x: number, y: number}) {
    // 감속하면서 이동
    const friction = 0.95;
    // requestAnimationFrame으로 부드럽게 처리
  }
}
```

**필요한 작업**:
- [ ] `animation/Pan.ts` 클래스
- [ ] 드래그 중 속도 추적
- [ ] 관성 효과 구현
- [ ] 애니메이션 취소 메커니즘 (새 인터랙션 시작 시)

**예상 난이도**: ⭐⭐⭐☆☆

---

## Phase 2: 벡터 레이어 (난이도: ⭐⭐⭐⭐☆)

**예상 소요 시간**: 5-7일
**목표**: 타일 외에 벡터 데이터를 지도에 표시

### 2.1 VectorLayer 기본 구조

**파일**:
- `src/layer/VectorLayer.ts`
- `src/source/VectorSource.ts`
- `src/feature/Feature.ts`
- `src/geom/Geometry.ts`

**클래스 구조**:
```typescript
// 지오메트리 타입
abstract class Geometry {
  abstract getType(): 'Point' | 'LineString' | 'Polygon';
  abstract getCoordinates(): any;
  abstract getBounds(): Extent;
}

// Feature (지오메트리 + 속성)
class Feature {
  private geometry: Geometry;
  private properties: Record<string, any>;
  private style?: Style;
}

// VectorSource (Feature 컬렉션)
class VectorSource {
  private features: Feature[] = [];

  addFeature(feature: Feature): void;
  removeFeature(feature: Feature): void;
  getFeaturesInExtent(extent: Extent): Feature[];
}

// VectorLayer
class VectorLayer extends Layer {
  private source: VectorSource;
  private style: Style;
}
```

**필요한 작업**:
- [ ] Geometry 추상 클래스 및 하위 클래스
- [ ] Feature 클래스
- [ ] VectorSource 클래스
- [ ] VectorLayer 클래스
- [ ] VectorRenderer (Canvas 기반)

**예상 난이도**: ⭐⭐⭐⭐☆

---

### 2.2 Point (마커/포인트)

**파일**: `src/geom/Point.ts`, `src/style/Icon.ts`

**구현 내용**:
```typescript
class Point extends Geometry {
  constructor(private coordinate: Coordinate) {}

  getType(): 'Point' { return 'Point'; }
  getCoordinates(): Coordinate { return this.coordinate; }
  getBounds(): Extent {
    return [this.coordinate[0], this.coordinate[1],
            this.coordinate[0], this.coordinate[1]];
  }
}

// 스타일
interface PointStyle {
  radius?: number;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  icon?: {
    src: string;
    size?: [number, number];
    anchor?: [number, number];
  };
}
```

**렌더링**:
```typescript
class VectorRenderer {
  renderPoint(ctx: CanvasRenderingContext2D, point: Point, style: PointStyle) {
    const [x, y] = this.coordinateToPixel(point.getCoordinates());

    if (style.icon) {
      // 아이콘 이미지 그리기
      ctx.drawImage(iconImage, x - anchor[0], y - anchor[1]);
    } else {
      // 원 그리기
      ctx.beginPath();
      ctx.arc(x, y, style.radius, 0, 2 * Math.PI);
      ctx.fillStyle = style.fillColor;
      ctx.fill();
      ctx.strokeStyle = style.strokeColor;
      ctx.stroke();
    }
  }
}
```

**필요한 작업**:
- [ ] Point 지오메트리 클래스
- [ ] 좌표 → 픽셀 변환 유틸
- [ ] 포인트 스타일 정의
- [ ] 아이콘 이미지 로딩 및 캐싱
- [ ] 렌더링 로직

**예상 난이도**: ⭐⭐⭐☆☆

---

### 2.3 LineString (선/경로)

**파일**: `src/geom/LineString.ts`

**구현 내용**:
```typescript
class LineString extends Geometry {
  constructor(private coordinates: Coordinate[]) {}

  getType(): 'LineString' { return 'LineString'; }
  getCoordinates(): Coordinate[] { return this.coordinates; }
  getBounds(): Extent {
    // 모든 좌표를 포함하는 최소 사각형 계산
  }
}

interface LineStyle {
  strokeColor?: string;
  strokeWidth?: number;
  lineDash?: number[];
  lineCap?: 'butt' | 'round' | 'square';
  lineJoin?: 'round' | 'bevel' | 'miter';
}
```

**렌더링**:
```typescript
renderLineString(ctx: CanvasRenderingContext2D, line: LineString, style: LineStyle) {
  const coords = line.getCoordinates();
  const pixels = coords.map(c => this.coordinateToPixel(c));

  ctx.beginPath();
  ctx.moveTo(pixels[0][0], pixels[0][1]);

  for (let i = 1; i < pixels.length; i++) {
    ctx.lineTo(pixels[i][0], pixels[i][1]);
  }

  ctx.strokeStyle = style.strokeColor;
  ctx.lineWidth = style.strokeWidth;
  ctx.setLineDash(style.lineDash || []);
  ctx.stroke();
}
```

**필요한 작업**:
- [ ] LineString 클래스
- [ ] Line 스타일 정의
- [ ] 렌더링 로직
- [ ] 선 단순화 (너무 많은 점 제거)

**예상 난이도**: ⭐⭐☆☆☆

---

### 2.4 Polygon (다각형/영역)

**파일**: `src/geom/Polygon.ts`

**구현 내용**:
```typescript
class Polygon extends Geometry {
  constructor(
    private coordinates: Coordinate[][], // 외부 링 + 내부 구멍들
  ) {}

  getType(): 'Polygon' { return 'Polygon'; }
  getCoordinates(): Coordinate[][] { return this.coordinates; }
}

interface PolygonStyle {
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  fillOpacity?: number;
}
```

**렌더링**:
```typescript
renderPolygon(ctx: CanvasRenderingContext2D, polygon: Polygon, style: PolygonStyle) {
  const rings = polygon.getCoordinates();

  ctx.beginPath();

  // 외부 링 그리기
  const outerRing = rings[0].map(c => this.coordinateToPixel(c));
  ctx.moveTo(outerRing[0][0], outerRing[0][1]);
  outerRing.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();

  // 내부 구멍들 (있다면)
  for (let i = 1; i < rings.length; i++) {
    const innerRing = rings[i].map(c => this.coordinateToPixel(c));
    ctx.moveTo(innerRing[0][0], innerRing[0][1]);
    innerRing.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
  }

  ctx.fillStyle = style.fillColor;
  ctx.globalAlpha = style.fillOpacity || 1;
  ctx.fill();

  ctx.globalAlpha = 1;
  ctx.strokeStyle = style.strokeColor;
  ctx.lineWidth = style.strokeWidth;
  ctx.stroke();
}
```

**필요한 작업**:
- [ ] Polygon 클래스
- [ ] 내부 구멍 지원
- [ ] Polygon 스타일
- [ ] 렌더링 로직

**예상 난이도**: ⭐⭐⭐☆☆

---

### 2.5 스타일 시스템

**파일**: `src/style/Style.ts`, `src/style/Fill.ts`, `src/style/Stroke.ts`

**구조**:
```typescript
class Fill {
  constructor(private color: string) {}
  getColor(): string { return this.color; }
}

class Stroke {
  constructor(
    private color: string,
    private width: number = 1,
    private lineDash?: number[]
  ) {}
}

class Style {
  constructor(
    private fill?: Fill,
    private stroke?: Stroke,
    private image?: Icon | Circle
  ) {}

  getFill(): Fill | undefined { return this.fill; }
  getStroke(): Stroke | undefined { return this.stroke; }
  getImage(): Icon | Circle | undefined { return this.image; }
}

// 사용 예시
const style = new Style({
  fill: new Fill({ color: 'rgba(255, 0, 0, 0.5)' }),
  stroke: new Stroke({ color: '#FF0000', width: 2 }),
});
```

**필요한 작업**:
- [ ] Fill, Stroke, Style 클래스
- [ ] Icon, Circle 이미지 스타일
- [ ] 스타일 함수 (feature 속성 기반 동적 스타일)

**예상 난이도**: ⭐⭐☆☆☆

---

## Phase 3: 고급 기능 (난이도: ⭐⭐⭐⭐☆)

**예상 소요 시간**: 7-10일
**목표**: 실용적인 지도 애플리케이션을 위한 고급 기능

### 3.1 팝업 (Overlay/Popup)

**파일**: `src/overlay/Overlay.ts`, `src/overlay/Popup.ts`

**구현 내용**:
```typescript
class Overlay {
  private element: HTMLElement;
  private position: Coordinate | null = null;
  private positioning: 'center-center' | 'bottom-center' | 'top-center';

  constructor(options: {
    element: HTMLElement;
    positioning?: string;
    offset?: [number, number];
  }) {}

  setPosition(coordinate: Coordinate | null): void {
    this.position = coordinate;
    this.updatePixelPosition();
  }

  private updatePixelPosition(): void {
    if (!this.position) {
      this.element.style.display = 'none';
      return;
    }

    const pixel = this.map.coordinateToPixel(this.position);
    this.element.style.left = pixel[0] + 'px';
    this.element.style.top = pixel[1] + 'px';
  }
}

// Popup은 Overlay를 상속해서 미리 스타일된 버전
class Popup extends Overlay {
  constructor(content: string | HTMLElement) {
    const container = document.createElement('div');
    container.className = 'cl-popup';
    container.innerHTML = `
      <div class="cl-popup-closer">×</div>
      <div class="cl-popup-content"></div>
    `;
    super({ element: container, positioning: 'bottom-center' });
  }
}
```

**필요한 작업**:
- [ ] Overlay 클래스
- [ ] 좌표 → 픽셀 변환 (View에서)
- [ ] 맵 이동/줌 시 팝업 위치 업데이트
- [ ] Popup 클래스 및 CSS
- [ ] 닫기 버튼 기능

**예상 난이도**: ⭐⭐⭐☆☆

---

### 3.2 컨트롤 (Zoom, Attribution 등)

**파일**: `src/control/Control.ts`, `src/control/Zoom.ts`

**구현 내용**:
```typescript
abstract class Control {
  protected element: HTMLElement;
  protected map?: Map;

  setMap(map: Map): void {
    this.map = map;
    if (this.element) {
      map.getTargetElement().appendChild(this.element);
    }
  }

  abstract render(): HTMLElement;
}

class ZoomControl extends Control {
  constructor(options?: { zoomInLabel?: string; zoomOutLabel?: string }) {
    super();
    this.element = this.render();
  }

  render(): HTMLElement {
    const container = document.createElement('div');
    container.className = 'cl-control-zoom';

    const zoomIn = document.createElement('button');
    zoomIn.textContent = '+';
    zoomIn.onclick = () => this.handleZoomIn();

    const zoomOut = document.createElement('button');
    zoomOut.textContent = '−';
    zoomOut.onclick = () => this.handleZoomOut();

    container.appendChild(zoomIn);
    container.appendChild(zoomOut);

    return container;
  }

  private handleZoomIn(): void {
    this.map?.setZoom(this.map.getZoom() + 1);
  }

  private handleZoomOut(): void {
    this.map?.setZoom(this.map.getZoom() - 1);
  }
}
```

**컨트롤 종류**:
- [ ] ZoomControl - 줌 버튼
- [ ] AttributionControl - 저작권 표시
- [ ] ScaleLineControl - 축척 표시
- [ ] FullScreenControl - 전체화면
- [ ] RotateControl - 회전 (추후)
- [ ] MousePositionControl - 마우스 좌표 표시

**필요한 작업**:
- [ ] Control 추상 클래스
- [ ] 각 컨트롤 구현
- [ ] CSS 스타일링
- [ ] Map에 컨트롤 추가/제거 메서드

**예상 난이도**: ⭐⭐☆☆☆

---

### 3.3 다양한 타일 소스

**파일**: `src/source/XYZ.ts`, `src/source/Google.ts` 등

**구현 내용**:
```typescript
// 범용 XYZ 타일 소스
class XYZSource extends Source {
  constructor(private options: {
    url: string;  // URL 템플릿: {z}/{x}/{y}
    maxZoom?: number;
    minZoom?: number;
    attributions?: string;
  }) {}

  getTileUrl(z: number, x: number, y: number): string {
    return this.options.url
      .replace('{z}', z.toString())
      .replace('{x}', x.toString())
      .replace('{y}', y.toString());
  }
}

// Google Maps 타일
class GoogleSource extends XYZSource {
  constructor(type: 'roadmap' | 'satellite' | 'terrain' | 'hybrid') {
    const urls = {
      roadmap: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      satellite: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
      terrain: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
      hybrid: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    };
    super({ url: urls[type] });
  }
}

// Bing Maps
class BingSource extends Source {
  // QuadKey 변환 필요
  private tileXYToQuadKey(x: number, y: number, z: number): string {
    let quadKey = '';
    for (let i = z; i > 0; i--) {
      let digit = 0;
      const mask = 1 << (i - 1);
      if ((x & mask) !== 0) digit++;
      if ((y & mask) !== 0) digit += 2;
      quadKey += digit.toString();
    }
    return quadKey;
  }
}

// Stamen Maps (수채화 스타일 등)
class StamenSource extends XYZSource {
  constructor(layer: 'toner' | 'terrain' | 'watercolor') {
    super({
      url: `https://stamen-tiles.a.ssl.fastly.net/${layer}/{z}/{x}/{y}.png`
    });
  }
}
```

**필요한 작업**:
- [ ] XYZ 범용 소스
- [ ] Google Maps 소스
- [ ] Bing Maps 소스 (QuadKey)
- [ ] Stamen 소스
- [ ] WMTS 소스 (고급)

**예상 난이도**: ⭐⭐⭐☆☆

---

### 3.4 Select Interaction (Feature 선택)

**파일**: `src/interaction/Select.ts`

**구현 내용**:
```typescript
class Select {
  private selectedFeatures: Feature[] = [];

  constructor(options?: {
    condition?: (event: MapBrowserEvent) => boolean; // 클릭, 호버 등
    style?: Style; // 선택된 feature 스타일
    layers?: VectorLayer[]; // 대상 레이어
  }) {}

  handleClick(event: MapBrowserEvent): void {
    const pixel = event.pixel;

    // 클릭한 위치의 feature 찾기
    const feature = this.map.forEachFeatureAtPixel(pixel, (feature) => {
      return feature;
    });

    if (feature) {
      this.selectFeature(feature);
    } else {
      this.clearSelection();
    }
  }

  private selectFeature(feature: Feature): void {
    this.clearSelection();
    this.selectedFeatures.push(feature);
    feature.setStyle(this.selectedStyle);
    this.dispatchEvent('select', { selected: [feature] });
  }
}

// Map 클래스에 추가 필요
class Map {
  forEachFeatureAtPixel(
    pixel: [number, number],
    callback: (feature: Feature, layer: VectorLayer) => any
  ): any {
    // 픽셀 → 좌표 변환
    const coordinate = this.pixelToCoordinate(pixel);

    // 각 벡터 레이어에서 해당 위치의 feature 찾기
    for (const layer of this.vectorLayers) {
      const features = layer.getSource().getFeaturesAtCoordinate(coordinate);
      for (const feature of features) {
        const result = callback(feature, layer);
        if (result) return result;
      }
    }
  }
}
```

**필요한 작업**:
- [ ] Select interaction 클래스
- [ ] forEachFeatureAtPixel 구현
- [ ] Feature hit detection (점, 선, 폴리곤)
- [ ] 선택 스타일 적용
- [ ] 이벤트 시스템 (select, deselect)

**예상 난이도**: ⭐⭐⭐⭐☆

---

### 3.5 Draw Interaction (그리기)

**파일**: `src/interaction/Draw.ts`

**구현 내용**:
```typescript
type DrawType = 'Point' | 'LineString' | 'Polygon';

class Draw {
  private drawingFeature: Feature | null = null;
  private coordinates: Coordinate[] = [];

  constructor(options: {
    type: DrawType;
    source: VectorSource; // 그린 feature를 추가할 소스
    style?: Style;
  }) {}

  handleClick(event: MapBrowserEvent): void {
    const coordinate = event.coordinate;

    if (this.type === 'Point') {
      this.finishDrawing([coordinate]);
    } else {
      this.coordinates.push(coordinate);
      this.updateDrawingFeature();
    }
  }

  handleDoubleClick(event: MapBrowserEvent): void {
    if (this.type === 'LineString' || this.type === 'Polygon') {
      this.finishDrawing(this.coordinates);
    }
  }

  handleMouseMove(event: MapBrowserEvent): void {
    if (this.coordinates.length > 0) {
      // 임시로 마우스 위치까지 선을 그려서 미리보기
      this.updatePreview(event.coordinate);
    }
  }

  private finishDrawing(coordinates: Coordinate[]): void {
    let geometry: Geometry;

    switch (this.type) {
      case 'Point':
        geometry = new Point(coordinates[0]);
        break;
      case 'LineString':
        geometry = new LineString(coordinates);
        break;
      case 'Polygon':
        geometry = new Polygon([coordinates]);
        break;
    }

    const feature = new Feature({ geometry });
    this.source.addFeature(feature);
    this.dispatchEvent('drawend', { feature });

    this.reset();
  }
}
```

**필요한 작업**:
- [ ] Draw interaction
- [ ] 임시 그리기 레이어 (스케치)
- [ ] 마우스 이동 시 미리보기
- [ ] Escape 키로 취소
- [ ] Snap (다른 feature에 스냅)

**예상 난이도**: ⭐⭐⭐⭐⭐

---

## Phase 4: 성능 최적화 (난이도: ⭐⭐⭐⭐⭐)

**예상 소요 시간**: 5-7일
**목표**: 대용량 데이터 처리 및 렌더링 성능 향상

### 4.1 타일 캐싱

**파일**: `src/tile/TileCache.ts`

**구현 내용**:
```typescript
class TileCache {
  private cache: Map<string, HTMLImageElement> = new Map();
  private maxSize: number = 256; // 최대 캐시 개수
  private lruQueue: string[] = []; // LRU 큐

  get(key: string): HTMLImageElement | undefined {
    if (this.cache.has(key)) {
      // LRU: 최근 사용으로 이동
      this.updateLRU(key);
      return this.cache.get(key);
    }
  }

  set(key: string, tile: HTMLImageElement): void {
    if (this.cache.size >= this.maxSize) {
      // 가장 오래된 타일 제거
      const oldest = this.lruQueue.shift();
      if (oldest) this.cache.delete(oldest);
    }

    this.cache.set(key, tile);
    this.lruQueue.push(key);
  }

  private updateLRU(key: string): void {
    const index = this.lruQueue.indexOf(key);
    if (index > -1) {
      this.lruQueue.splice(index, 1);
      this.lruQueue.push(key);
    }
  }
}
```

**필요한 작업**:
- [ ] LRU 캐시 구현
- [ ] 캐시 크기 설정
- [ ] 메모리 관리
- [ ] 타일 로드 전 캐시 확인

**예상 난이도**: ⭐⭐⭐☆☆

---

### 4.2 Viewport Culling (화면 밖 객체 제거)

**구현 내용**:
```typescript
class VectorRenderer {
  render(features: Feature[], extent: Extent): void {
    // 화면에 보이는 feature만 필터링
    const visibleFeatures = features.filter(feature => {
      const featureBounds = feature.getGeometry().getBounds();
      return this.intersects(featureBounds, extent);
    });

    // 렌더링
    visibleFeatures.forEach(feature => this.renderFeature(feature));
  }

  private intersects(bounds1: Extent, bounds2: Extent): boolean {
    return !(
      bounds1[2] < bounds2[0] ||
      bounds1[0] > bounds2[2] ||
      bounds1[3] < bounds2[1] ||
      bounds1[1] > bounds2[3]
    );
  }
}
```

**필요한 작업**:
- [ ] Extent intersection 체크
- [ ] Feature bounds 캐싱
- [ ] Spatial index (R-tree) 구현

**예상 난이도**: ⭐⭐⭐⭐☆

---

### 4.3 렌더링 최적화

**전략들**:

1. **레이어 캐싱**:
```typescript
// 벡터 레이어를 오프스크린 캔버스에 그리고 캐시
class LayerCache {
  private offscreenCanvas: HTMLCanvasElement;

  render(layer: VectorLayer, extent: Extent): void {
    if (this.isCached(layer, extent)) {
      // 캐시된 이미지 사용
      this.context.drawImage(this.offscreenCanvas, 0, 0);
    } else {
      // 새로 렌더링하고 캐시
      this.renderToCache(layer, extent);
    }
  }
}
```

2. **좌표 변환 최적화**:
```typescript
// 좌표 변환 결과 캐싱
class CoordinateCache {
  private cache: Map<string, [number, number]> = new Map();

  toPixel(coord: Coordinate, zoom: number): [number, number] {
    const key = `${coord[0]},${coord[1]},${zoom}`;
    if (!this.cache.has(key)) {
      this.cache.set(key, this.calculatePixel(coord, zoom));
    }
    return this.cache.get(key)!;
  }
}
```

3. **Line Simplification** (Ramer-Douglas-Peucker):
```typescript
// 줌 아웃 시 선 단순화
function simplifyLine(points: Coordinate[], tolerance: number): Coordinate[] {
  // Douglas-Peucker 알고리즘
}
```

**필요한 작업**:
- [ ] 오프스크린 캔버스 렌더링
- [ ] 좌표 변환 캐싱
- [ ] Line simplification
- [ ] Dirty flag 시스템 (변경된 것만 re-render)

**예상 난이도**: ⭐⭐⭐⭐⭐

---

### 4.4 Web Workers (백그라운드 처리)

**파일**: `src/worker/tile-worker.ts`

**구현 내용**:
```typescript
// 메인 스레드
class TileLoader {
  private worker: Worker;

  constructor() {
    this.worker = new Worker(new URL('./tile-worker.ts', import.meta.url));

    this.worker.onmessage = (e) => {
      const { tileKey, imageData } = e.data;
      this.handleTileLoaded(tileKey, imageData);
    };
  }

  loadTile(z: number, x: number, y: number, url: string): void {
    this.worker.postMessage({ z, x, y, url });
  }
}

// tile-worker.ts
self.onmessage = async (e) => {
  const { z, x, y, url } = e.data;

  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);

    self.postMessage({
      tileKey: `${z}-${x}-${y}`,
      bitmap
    }, [bitmap]);
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
```

**필요한 작업**:
- [ ] Tile loading worker
- [ ] GeoJSON parsing worker
- [ ] Geometry simplification worker
- [ ] Transferable objects 사용

**예상 난이도**: ⭐⭐⭐⭐☆

---

### 4.5 가상화 (많은 Feature 렌더링)

**구현 내용**:
```typescript
// Clustering (가까운 포인트들을 하나로 묶기)
class ClusterSource extends VectorSource {
  private distance: number = 40; // 픽셀 거리

  private cluster(features: Feature[], resolution: number): Feature[] {
    const clustered: Feature[] = [];
    const processed = new Set<Feature>();

    for (const feature of features) {
      if (processed.has(feature)) continue;

      const cluster = [feature];
      const coord = feature.getGeometry().getCoordinates();

      // 주변 feature들 찾기
      for (const other of features) {
        if (other === feature || processed.has(other)) continue;

        const otherCoord = other.getGeometry().getCoordinates();
        const distance = this.distance(coord, otherCoord) / resolution;

        if (distance < this.distance) {
          cluster.push(other);
          processed.add(other);
        }
      }

      // 클러스터 feature 생성
      if (cluster.length > 1) {
        const clusterFeature = new Feature({
          geometry: new Point(coord),
          features: cluster,
          count: cluster.length
        });
        clustered.push(clusterFeature);
      } else {
        clustered.push(feature);
      }

      processed.add(feature);
    }

    return clustered;
  }
}
```

**필요한 작업**:
- [ ] Clustering 알고리즘
- [ ] 클러스터 스타일 (숫자 표시)
- [ ] 줌 시 클러스터 분해 애니메이션
- [ ] 대용량 데이터 테스트 (10,000+ points)

**예상 난이도**: ⭐⭐⭐⭐☆

---

## Phase 5: 확장성 (난이도: ⭐⭐⭐⭐⭐)

**예상 소요 시간**: 10-14일
**목표**: 생태계 구축 및 실제 프로젝트 사용 가능

### 5.1 이벤트 시스템

**파일**: `src/events/EventTarget.ts`

**구현 내용**:
```typescript
interface EventListener {
  type: string;
  listener: (event: any) => void;
}

class EventTarget {
  private listeners: Map<string, Function[]> = new Map();

  on(type: string, listener: Function): void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, []);
    }
    this.listeners.get(type)!.push(listener);
  }

  un(type: string, listener: Function): void {
    const listeners = this.listeners.get(type);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  once(type: string, listener: Function): void {
    const wrappedListener = (event: any) => {
      listener(event);
      this.un(type, wrappedListener);
    };
    this.on(type, wrappedListener);
  }

  dispatchEvent(type: string, event: any): void {
    const listeners = this.listeners.get(type);
    if (listeners) {
      listeners.forEach(listener => listener(event));
    }
  }
}

// Map 이벤트 예시
map.on('click', (event) => {
  console.log('Clicked at:', event.coordinate);
});

map.on('moveend', () => {
  console.log('Map moved');
});

layer.on('change', () => {
  console.log('Layer changed');
});
```

**이벤트 종류**:
- Map: `click`, `dblclick`, `pointermove`, `movestart`, `moveend`, `singleclick`
- View: `change:center`, `change:zoom`, `change:resolution`
- Layer: `change:visible`, `change:opacity`, `prerender`, `postrender`
- Source: `addfeature`, `removefeature`, `changefeature`

**필요한 작업**:
- [ ] EventTarget 기본 클래스
- [ ] 모든 주요 클래스에서 상속
- [ ] 이벤트 타입 정의
- [ ] 이벤트 버블링

**예상 난이도**: ⭐⭐⭐☆☆

---

### 5.2 GeoJSON 지원

**파일**: `src/format/GeoJSON.ts`

**구현 내용**:
```typescript
class GeoJSON {
  /**
   * GeoJSON을 Feature 배열로 파싱
   */
  readFeatures(geojson: any): Feature[] {
    if (geojson.type === 'FeatureCollection') {
      return geojson.features.map(f => this.readFeature(f));
    } else if (geojson.type === 'Feature') {
      return [this.readFeature(geojson)];
    }
    return [];
  }

  private readFeature(geojsonFeature: any): Feature {
    const geometry = this.readGeometry(geojsonFeature.geometry);
    return new Feature({
      geometry,
      properties: geojsonFeature.properties
    });
  }

  private readGeometry(geojsonGeom: any): Geometry {
    switch (geojsonGeom.type) {
      case 'Point':
        return new Point(geojsonGeom.coordinates);
      case 'LineString':
        return new LineString(geojsonGeom.coordinates);
      case 'Polygon':
        return new Polygon(geojsonGeom.coordinates);
      case 'MultiPoint':
        return new MultiPoint(geojsonGeom.coordinates);
      // ... 기타 타입들
    }
  }

  /**
   * Feature를 GeoJSON으로 변환
   */
  writeFeature(feature: Feature): any {
    return {
      type: 'Feature',
      geometry: this.writeGeometry(feature.getGeometry()),
      properties: feature.getProperties()
    };
  }
}

// 사용 예시
const geojson = new GeoJSON();
const features = geojson.readFeatures({
  type: 'FeatureCollection',
  features: [...]
});

vectorSource.addFeatures(features);
```

**필요한 작업**:
- [ ] GeoJSON 파서
- [ ] Feature → GeoJSON 변환
- [ ] Multi* geometry 타입 지원
- [ ] GeometryCollection 지원
- [ ] CRS 변환 (EPSG:4326 ↔ EPSG:3857)

**예상 난이도**: ⭐⭐⭐⭐☆

---

### 5.3 다양한 좌표계 지원

**파일**: `src/proj/Proj.ts`

**구현 내용**:
```typescript
// proj4js 통합
import proj4 from 'proj4';

class Proj {
  private static projections: Map<string, proj4.Projection> = new Map();

  /**
   * 좌표계 등록
   */
  static register(code: string, def: string): void {
    proj4.defs(code, def);
    this.projections.set(code, proj4(code));
  }

  /**
   * 좌표 변환
   */
  static transform(
    coordinate: Coordinate,
    source: string,
    destination: string
  ): Coordinate {
    return proj4(source, destination, coordinate);
  }
}

// 한국 좌표계 등록
Proj.register('EPSG:5179',
  '+proj=tmerc +lat_0=38 +lon_0=127.5 +k=0.9996 +x_0=1000000 +y_0=2000000 +ellps=GRS80 +units=m +no_defs');

// 사용
const transformed = Proj.transform(
  [127.0, 37.5],
  'EPSG:4326',  // WGS84
  'EPSG:5179'   // Korea 2000
);
```

**필요한 작업**:
- [ ] proj4 통합
- [ ] 자주 쓰는 좌표계 사전 등록
- [ ] Projection 클래스에 통합
- [ ] Extent 변환

**예상 난이도**: ⭐⭐⭐☆☆

---

### 5.4 플러그인 시스템

**파일**: `src/plugin/Plugin.ts`

**구현 내용**:
```typescript
abstract class Plugin {
  protected map?: Map;

  abstract getName(): string;
  abstract install(map: Map): void;
  abstract uninstall(): void;
}

// Map에 플러그인 시스템 추가
class Map {
  private plugins: Map<string, Plugin> = new Map();

  use(plugin: Plugin): void {
    const name = plugin.getName();
    if (this.plugins.has(name)) {
      throw new Error(`Plugin ${name} already installed`);
    }

    plugin.install(this);
    this.plugins.set(name, plugin);
  }

  unuse(name: string): void {
    const plugin = this.plugins.get(name);
    if (plugin) {
      plugin.uninstall();
      this.plugins.delete(name);
    }
  }
}

// 플러그인 예시: Minimap
class MinimapPlugin extends Plugin {
  private minimapDiv?: HTMLElement;

  getName(): string {
    return 'minimap';
  }

  install(map: Map): void {
    this.map = map;

    // Minimap DOM 생성
    this.minimapDiv = document.createElement('div');
    this.minimapDiv.className = 'cl-minimap';
    map.getTargetElement().appendChild(this.minimapDiv);

    // Minimap 지도 생성
    const minimapView = new View({
      center: map.getView().getCenter(),
      zoom: map.getView().getZoom() - 5
    });

    // 메인 지도 이동 시 minimap 동기화
    map.on('moveend', () => {
      minimapView.setCenter(map.getView().getCenter());
    });
  }

  uninstall(): void {
    if (this.minimapDiv) {
      this.minimapDiv.remove();
    }
  }
}

// 사용
map.use(new MinimapPlugin());
```

**플러그인 아이디어**:
- [ ] Minimap
- [ ] Heatmap
- [ ] Measurement (거리/면적 측정)
- [ ] Geocoding (주소 검색)
- [ ] Routing (경로 찾기)
- [ ] Print (지도 출력)

**예상 난이도**: ⭐⭐⭐⭐☆

---

### 5.5 오프라인 지도

**파일**: `src/source/OfflineTileSource.ts`

**구현 내용**:
```typescript
class OfflineTileSource extends Source {
  private db: IDBDatabase;

  async init(): Promise<void> {
    // IndexedDB 초기화
    this.db = await this.openDatabase();
  }

  async getTileUrl(z: number, x: number, y: number): Promise<string> {
    const key = `${z}-${x}-${y}`;

    // 1. IndexedDB에서 찾기
    const cached = await this.getTileFromCache(key);
    if (cached) {
      return URL.createObjectURL(cached);
    }

    // 2. 네트워크에서 가져오기
    const url = this.onlineSource.getTileUrl(z, x, y);
    const blob = await fetch(url).then(r => r.blob());

    // 3. 캐시에 저장
    await this.saveTileToCache(key, blob);

    return URL.createObjectURL(blob);
  }

  private async getTileFromCache(key: string): Promise<Blob | null> {
    return new Promise((resolve) => {
      const transaction = this.db.transaction(['tiles'], 'readonly');
      const store = transaction.objectStore('tiles');
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result?.blob || null);
      request.onerror = () => resolve(null);
    });
  }

  private async saveTileToCache(key: string, blob: Blob): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['tiles'], 'readwrite');
      const store = transaction.objectStore('tiles');
      const request = store.put({ key, blob, timestamp: Date.now() });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * 특정 영역의 타일들을 미리 다운로드
   */
  async downloadArea(extent: Extent, minZoom: number, maxZoom: number): Promise<void> {
    for (let z = minZoom; z <= maxZoom; z++) {
      const tiles = this.getTilesInExtent(extent, z);

      for (const [x, y] of tiles) {
        await this.getTileUrl(z, x, y);
        // 진행률 이벤트 발생
        this.dispatchEvent('downloadprogress', { z, x, y });
      }
    }
  }
}
```

**필요한 작업**:
- [ ] IndexedDB 통합
- [ ] 타일 캐싱
- [ ] 영역 다운로드 기능
- [ ] Service Worker 통합
- [ ] 용량 관리

**예상 난이도**: ⭐⭐⭐⭐⭐

---

## 테스트 전략

### 단위 테스트 (Jest)

```typescript
// src/projection/WebMercator.test.ts
describe('WebMercatorProjection', () => {
  const proj = new WebMercatorProjection();

  test('서울 좌표 변환', () => {
    const { x, y } = proj.latLonToXY(16, 37.5529, 127.0140);
    expect(x).toBeCloseTo(57557, 0);
    expect(y).toBeCloseTo(25551, 0);
  });

  test('역변환 정확도', () => {
    const original = { lat: 37.5529, lon: 127.0140 };
    const { x, y } = proj.latLonToXY(16, original.lat, original.lon);
    const converted = proj.xyToLatLon(16, x, y);

    expect(converted.lat).toBeCloseTo(original.lat, 4);
    expect(converted.lon).toBeCloseTo(original.lon, 4);
  });
});
```

### E2E 테스트 (Playwright)

```typescript
test('지도 드래그', async ({ page }) => {
  await page.goto('http://localhost:3000');

  const map = await page.locator('#map-container');
  await map.dragTo(map, {
    sourcePosition: { x: 400, y: 300 },
    targetPosition: { x: 500, y: 400 }
  });

  // 중심점이 변경되었는지 확인
});
```

---

## 다음 단계 우선순위

각 Phase를 순서대로 진행하되, 다음 우선순위로:

**즉시 시작 가능**:
1. Phase 1.1-1.2 (마우스 휠 줌, 더블클릭 줌) - 가장 기본적
2. Phase 2.1-2.2 (VectorLayer, Point) - 핵심 기능

**단기 목표** (1-2주):
3. Phase 1.3-1.4 (애니메이션)
4. Phase 2.3-2.4 (LineString, Polygon)
5. Phase 3.1-3.2 (Popup, Control)

**중기 목표** (1개월):
6. Phase 3.3-3.4 (다양한 소스, Select)
7. Phase 4.1-4.2 (캐싱, Culling)

**장기 목표** (2-3개월):
8. Phase 3.5 (Draw)
9. Phase 4.3-4.5 (고급 최적화)
10. Phase 5 (확장성)

---

**작성일**: 2025-11-14
**문서 버전**: 2.0
