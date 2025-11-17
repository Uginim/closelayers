# CloseLayers - 프로젝트 계획 및 아키텍처

## 📋 프로젝트 개요

**CloseLayers**는 OpenLayers를 모방한 교육용 웹 지도 라이브러리입니다. TypeScript와 Canvas API를 사용하여 간단하지만 확장 가능한 구조로 설계되었습니다.

## 🎯 목표

- OpenLayers의 핵심 개념을 이해하고 구현
- 모듈화된 TypeScript 코드베이스 구축
- 간단하면서도 확장 가능한 아키텍처 설계
- 실제 동작하는 웹 지도 기능 구현

## 🏗️ 아키텍처

### 프로젝트 구조

```
closelayers/
├── src/
│   ├── core/              # 핵심 클래스들
│   │   ├── Map.ts         # 메인 Map 클래스
│   │   └── View.ts        # 뷰포트 관리 (줌, 중심점)
│   ├── layer/             # 레이어 클래스들
│   │   ├── Layer.ts       # 추상 레이어 클래스
│   │   └── TileLayer.ts   # 타일 레이어 구현
│   ├── source/            # 데이터 소스
│   │   ├── Source.ts      # 추상 소스 클래스
│   │   └── OSM.ts         # OpenStreetMap 타일 소스
│   ├── projection/        # 좌표계 변환
│   │   ├── Projection.ts  # 추상 투영 클래스
│   │   └── WebMercator.ts # Web Mercator 투영법 (EPSG:3857)
│   ├── renderer/          # 렌더링 엔진
│   │   └── CanvasRenderer.ts  # Canvas 기반 렌더러
│   ├── interaction/       # 사용자 인터랙션
│   │   └── DragPan.ts     # 드래그 앤 팬 기능
│   ├── types/             # TypeScript 타입 정의
│   │   └── index.ts       # 공통 타입들
│   └── index.ts           # 라이브러리 진입점
├── examples/              # 예제 파일들
├── dist/                  # 빌드 결과물
├── index.html             # 기본 예제 페이지
├── package.json
├── tsconfig.json          # TypeScript 설정
├── vite.config.ts         # Vite 빌드 설정
└── PLAN.md               # 이 문서
```

## 🔧 기술 스택

- **TypeScript**: 타입 안정성과 최신 JavaScript 기능
- **Vite**: 빠른 개발 서버와 번들링
- **Canvas API**: 지도 렌더링
- **ES Modules**: 모던 모듈 시스템

## 📦 핵심 모듈 설명

### 1. Core (핵심)

#### Map.ts
- 지도의 최상위 컨테이너
- 레이어, 뷰, 렌더러, 인터랙션 관리
- 사용자가 직접 상호작용하는 메인 클래스

```typescript
const map = new Map({
  target: 'map-container',
  view: { center: { lat: 37.5529, lon: 127.0140 }, zoom: 16 },
  layers: [osmLayer]
});
```

#### View.ts
- 지도의 중심점과 줌 레벨 관리
- 화면에 보이는 영역(extent) 계산
- 픽셀 단위 이동 처리

### 2. Projection (투영법)

#### WebMercator.ts
- 위경도 좌표 ↔ 픽셀 좌표 변환
- EPSG:3857 (Web Mercator) 투영법 구현
- 대부분의 온라인 지도 서비스에서 사용

**핵심 공식:**
- 경도(λ) → X: `256 / (2π) × 2^z × (λ + π)`
- 위도(φ) → Y: `256 / (2π) × 2^z × (π - ln(tan(π/4 + φ/2)))`

### 3. Layer & Source (레이어와 소스)

#### TileLayer.ts
- 타일 기반 지도 레이어
- Source로부터 타일 이미지 가져옴
- 가시성, 투명도 제어

#### OSMSource.ts
- OpenStreetMap 타일 서버 연결
- 타일 URL 생성: `https://a.tile.openstreetmap.org/{z}/{x}/{y}.png`

### 4. Renderer (렌더러)

#### CanvasRenderer.ts
- Canvas API를 사용한 타일 렌더링
- 비동기 이미지 로딩
- 드래그 시 부드러운 이동 처리
- CORS 처리 (`crossOrigin = "Anonymous"`)

**렌더링 프로세스:**
1. 현재 뷰포트의 extent 계산
2. 필요한 타일 좌표 계산 (256px 단위)
3. 각 타일 비동기 로드 및 그리기

### 5. Interaction (인터랙션)

#### DragPan.ts
- 마우스 드래그로 지도 이동
- 이벤트 핸들링: mousedown, mousemove, mouseup, mouseout
- 이동 거리 계산 및 콜백 호출

## 🚀 구현된 기능

### ✅ 현재 구현됨
1. **타일 지도 렌더링** - OSM 타일 로드 및 표시
2. **드래그 앤 팬** - 마우스로 지도 이동
3. **줌 레벨 변경** - setZoom() 메서드 제공
4. **Web Mercator 투영** - 위경도 ↔ 픽셀 좌표 변환
5. **모듈화된 구조** - 각 기능이 독립적인 모듈
6. **TypeScript 타입 안정성** - 컴파일 타임 오류 검출

### 🔜 향후 구현 계획

#### Phase 1: 기본 인터랙션 강화
- [ ] **마우스 휠 줌** - 마우스 휠로 줌 인/아웃
- [ ] **더블 클릭 줌** - 더블 클릭 시 확대
- [ ] **줌 애니메이션** - 부드러운 줌 전환
- [ ] **패닝 애니메이션** - 부드러운 이동

#### Phase 2: 벡터 레이어
- [ ] **VectorLayer** - 벡터 데이터 표시
- [ ] **마커/포인트** - 특정 위치 표시
- [ ] **선(LineString)** - 경로 표시
- [ ] **폴리곤(Polygon)** - 영역 표시
- [ ] **스타일링** - 색상, 두께, 아이콘 등

#### Phase 3: 고급 기능
- [ ] **팝업(Popup)** - 마커 클릭 시 정보 표시
- [ ] **컨트롤(Control)** - 줌 버튼, 레이어 스위처 등
- [ ] **다양한 타일 소스** - Google, Bing, MapBox 등
- [ ] **지오메트리 편집** - 그리기, 수정, 삭제
- [ ] **이벤트 시스템** - click, hover, zoom 등 이벤트

#### Phase 4: 성능 최적화
- [ ] **타일 캐싱** - 이미 로드된 타일 재사용
- [ ] **Viewport Culling** - 화면 밖 타일 제거
- [ ] **Web Workers** - 백그라운드 처리
- [ ] **가상화(Virtualization)** - 많은 객체 효율적 렌더링

#### Phase 5: 확장성
- [ ] **플러그인 시스템** - 사용자 정의 확장
- [ ] **GeoJSON 지원** - 표준 지리 데이터 형식
- [ ] **좌표계 변환** - 다양한 EPSG 코드 지원
- [ ] **오프라인 지도** - 로컬 타일 사용

## 💻 개발 가이드

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build

# 프리뷰
npm run preview
```

### 기본 사용법

```typescript
import { Map, TileLayer, OSMSource } from './src/index.ts';

// 레이어 생성
const osmLayer = new TileLayer({
  source: new OSMSource()
});

// 지도 생성
const map = new Map({
  target: 'map-container',
  view: {
    center: { lat: 37.5529, lon: 127.0140 },
    zoom: 16
  },
  layers: [osmLayer]
});

// 줌 변경
map.setZoom(14);

// 레이어 추가
const newLayer = new TileLayer({ source: new OSMSource() });
map.addLayer(newLayer);
```

## 📚 OpenLayers와의 비교

| 기능 | CloseLayers | OpenLayers |
|------|-------------|------------|
| 타일 렌더링 | ✅ Canvas | ✅ Canvas/WebGL |
| 벡터 렌더링 | ⏳ 계획 중 | ✅ |
| 3D 지도 | ❌ | ✅ (Cesium) |
| 플러그인 | ⏳ 계획 중 | ✅ |
| 크기 | ~50KB | ~500KB |
| 복잡도 | 간단 | 복잡 |
| 목적 | 교육용 | 프로덕션 |

## 🎓 학습 포인트

이 프로젝트를 통해 배울 수 있는 것들:

1. **지도 투영법** - 지구를 2D 평면으로 변환하는 방법
2. **타일 시스템** - 대용량 지도를 효율적으로 표시하는 방법
3. **Canvas API** - 저수준 2D 그래픽 프로그래밍
4. **TypeScript 아키텍처** - 대규모 프로젝트 구조 설계
5. **비동기 프로그래밍** - 이미지 로딩, 이벤트 처리
6. **좌표계 변환** - 수학적 알고리즘 구현

## 🔍 참고 자료

- [OpenLayers Official](https://openlayers.org/)
- [Web Mercator Projection](https://en.wikipedia.org/wiki/Web_Mercator_projection)
- [Tile Map Service](https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames)
- [Canvas API MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

## 📝 라이선스

ISC License - 교육 목적으로 자유롭게 사용 가능

---

**작성일**: 2025-11-13
**버전**: 1.0.0
**작성자**: Hyeonuk
