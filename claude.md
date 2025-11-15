# ImgTextSelectJS - 이미지/PDF 텍스트 선택 웹 애플리케이션

## 프로젝트 개요
업로드한 이미지 및 PDF 파일에서 텍스트를 자동으로 인식하거나 추출하고, 인식된 텍스트를 마우스로 선택하여 복사할 수 있는 웹 애플리케이션

## 📋 작업 추적
**중요**: 이 프로젝트의 모든 개발 작업은 `TODO.md` 파일을 통해 추적되어야 합니다.
- **작업 계획서**: [TODO.md](./TODO.md) - 전체 개발 계획 및 체크리스트
- **진행 상황**: 각 작업 완료 시 TODO.md의 체크박스를 업데이트하여 진행률을 추적
- **일일 로그**: TODO.md 하단의 일일 작업 로그에 당일 완료한 작업을 기록
- **이슈 트래킹**: 발견된 문제나 버그는 TODO.md의 이슈 섹션에 기록

### 개발 지침
1. 새로운 기능 구현 시작 전, TODO.md에서 해당 작업을 확인
2. 작업 완료 후 체크박스를 체크하고 완료 시간 기록
3. 예상치 못한 추가 작업이 필요한 경우 TODO.md에 추가
4. 각 Phase 완료 시 진행률 업데이트

## Requirement (비개발자 시각)

### 핵심 기능
1. **파일 업로드**: 드래그앤드롭 또는 클릭으로 이미지 파일(JPEG, PNG 등) 및 PDF 파일을 웹페이지에 업로드할 수 있어야 함
2. **이미지 텍스트 인식**: 업로드한 이미지에 있는 모든 텍스트를 자동으로 찾아서 읽을 수 있게 만들어야 함 (OCR)
3. **PDF 뷰어**: 업로드한 PDF를 브라우저 내에서 직접 볼 수 있어야 함 (페이지 넘기기, 확대/축소 지원)
4. **PDF 텍스트 추출**: PDF 내장 텍스트 레이어를 자동으로 활성화하여 텍스트 선택 가능하게 함
5. **텍스트 선택**: 이미지 속 텍스트 및 PDF 문서의 텍스트를 마우스로 드래그하여 선택할 수 있어야 함 (일반 웹페이지 텍스트 선택처럼)
6. **텍스트 복사**: 선택한 텍스트를 Ctrl+C(또는 우클릭 > 복사)로 복사할 수 있어야 함
7. **진행 상태 표시**: 텍스트 인식이나 PDF 로딩 중 진행률을 보여줘야 함 (예: "텍스트 인식 중... 45%")
8. **다국어 지원**: 최소한 한국어와 영어 텍스트를 모두 인식해야 함
9. **반응형 디자인**: 모바일, 태블릿, PC 모든 화면에서 사용 가능해야 함

### 사용자 경험
- 복잡한 설정 없이 이미지나 PDF만 업로드하면 바로 사용 가능
- 이미지는 텍스트 인식 완료 후, PDF는 로딩 완료 후 바로 텍스트 선택 가능
- 선택 가능한 텍스트 영역은 시각적으로 구분되어야 함 (호버 시 하이라이트 등)
- PDF의 경우 페이지 썸네일, 페이지 번호, 확대/축소 컨트롤 제공
- 에러 발생 시 명확한 안내 메시지 표시

## Implementation Detail (개발자 시각)

### 기술 스택
- **Frontend**: 순수 JavaScript (Vanilla JS)
- **OCR Engine**: Tesseract.js v6.0.0 (이미지 텍스트 인식)
- **PDF Viewer**: PDF.js v4.0.0 (Mozilla 오픈소스 PDF 뷰어)
- **UI 구현**: HTML5 Canvas + CSS3
- **Build Tool**: 없음 (CDN 사용)

### 아키텍처 설계

#### 1. 프로젝트 구조
```
ImgTextSelectJS/
├── index.html              # 메인 HTML 파일
├── css/
│   └── styles.css         # 스타일시트
├── js/
│   ├── app.js             # 메인 애플리케이션 진입점
│   ├── ocr-handler.js     # OCR 처리 모듈
│   ├── pdf-handler.js     # PDF 처리 및 뷰어 모듈
│   ├── overlay-manager.js  # 텍스트 오버레이 관리
│   ├── image-handler.js   # 이미지 업로드/처리
│   ├── file-handler.js    # 파일 타입 판별 및 라우팅
│   └── utils.js           # 유틸리티 함수
├── assets/
│   └── icons/             # 아이콘 리소스
└── claude.md              # 프로젝트 문서
```

#### 2. 핵심 모듈 설계

##### OCR Handler Module
```javascript
class OCRHandler {
  constructor() {
    this.worker = null;
    this.languages = ['kor', 'eng']; // 한국어 + 영어
  }

  async initialize() {
    // Tesseract.js Worker 초기화
    // 언어 데이터 로드
  }

  async recognizeImage(imageFile, progressCallback) {
    // 이미지 OCR 처리
    // word 단위 바운딩 박스 정보 추출
    // 진행률 콜백 호출
  }

  terminate() {
    // Worker 정리
  }
}
```

##### Overlay Manager Module
```javascript
class OverlayManager {
  constructor(containerElement) {
    this.container = containerElement;
    this.overlayElements = [];
    this.scale = { x: 1, y: 1 };
  }

  createOverlays(ocrData, imageElement) {
    // OCR 데이터를 바탕으로 오버레이 요소 생성
    // 각 word별로 div 요소 생성
    // position: absolute로 이미지 위에 배치
  }

  updateScale(newImageSize, originalImageSize) {
    // 이미지 크기 변경 시 스케일 재계산
    // 모든 오버레이 위치 업데이트
  }

  clearOverlays() {
    // 모든 오버레이 요소 제거
  }
}
```

##### Image Handler Module
```javascript
class ImageHandler {
  constructor() {
    this.supportedFormats = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  }

  setupDragDrop(dropZone) {
    // 드래그앤드롭 이벤트 처리
  }

  validateImage(file) {
    // 파일 형식 검증
    // 파일 크기 검증 (최대 10MB)
  }

  loadImage(file) {
    // 이미지 로드 및 표시
    // 원본 크기 정보 저장
  }
}
```

##### PDF Handler Module
```javascript
class PDFHandler {
  constructor() {
    this.pdfjsLib = null;
    this.currentPDF = null;
    this.currentPage = 1;
    this.totalPages = 0;
    this.pageScale = 1.5;
  }

  async initialize() {
    // PDF.js 라이브러리 초기화
    // Worker 설정 (pdf.worker.js)
  }

  async loadPDF(file, progressCallback) {
    // PDF 파일 로드
    // 페이지 수 확인
    // 첫 페이지 렌더링
  }

  async renderPage(pageNum) {
    // Canvas에 PDF 페이지 렌더링
    // 텍스트 레이어 생성 및 오버레이
  }

  async createTextLayer(page, viewport, container) {
    // PDF.js의 textContent 추출
    // 텍스트 레이어 div 생성
    // renderTextLayer 호출로 텍스트 배치
  }

  nextPage() {
    // 다음 페이지로 이동
  }

  previousPage() {
    // 이전 페이지로 이동
  }

  zoomIn() {
    // 확대
  }

  zoomOut() {
    // 축소
  }
}
```

##### File Handler Module
```javascript
class FileHandler {
  constructor() {
    this.imageHandler = new ImageHandler();
    this.pdfHandler = new PDFHandler();
    this.supportedFormats = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf'
    ];
  }

  async processFile(file) {
    // 파일 타입 확인
    // 이미지면 imageHandler로 라우팅
    // PDF면 pdfHandler로 라우팅
  }

  validateFile(file) {
    // 지원 형식 확인
    // 파일 크기 확인 (이미지 10MB, PDF 50MB)
  }
}
```

#### 3. 텍스트 선택 구현 방식

##### 오버레이 기반 접근 (이미지)
1. 이미지를 `<div class="image-container">`에 배치
2. OCR로 인식된 각 word에 대해 투명한 `<div class="text-overlay">` 생성
3. 각 오버레이 div에 실제 텍스트 내용 포함
4. CSS로 선택 가능하게 설정:
```css
.text-overlay {
  position: absolute;
  user-select: text;
  cursor: text;
  background: transparent;
}

.text-overlay:hover {
  background: rgba(255, 255, 0, 0.3);
}
```

##### PDF 텍스트 레이어 접근 (PDF)
1. PDF를 Canvas에 렌더링
2. PDF.js의 getTextContent()로 텍스트 정보 추출
3. textLayer div 생성 및 Canvas 위에 오버레이
4. PDF.js의 renderTextLayer() 사용:
```javascript
pdfjsLib.renderTextLayer({
  textContentSource: textContent,
  container: document.getElementById('text-layer'),
  viewport: viewport,
  textDivs: []
});
```

##### PDF 텍스트 레이어 CSS
```css
.textLayer {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  opacity: 0.2;
  line-height: 1.0;
}

.textLayer > div {
  color: transparent;
  position: absolute;
  white-space: pre;
  cursor: text;
  transform-origin: 0% 0%;
}

.textLayer ::selection {
  background: rgba(0, 0, 255, 0.3);
}
```

##### 좌표 변환 로직
```javascript
function transformCoordinates(bbox, scale) {
  return {
    left: bbox.x0 * scale.x,
    top: bbox.y0 * scale.y,
    width: (bbox.x1 - bbox.x0) * scale.x,
    height: (bbox.y1 - bbox.y0) * scale.y
  };
}
```

#### 4. 진행 상태 관리
```javascript
const progressStates = {
  IDLE: 'idle',
  LOADING_IMAGE: 'loading_image',
  LOADING_PDF: 'loading_pdf',
  INITIALIZING_OCR: 'initializing_ocr',
  INITIALIZING_PDF: 'initializing_pdf',
  PROCESSING: 'processing',
  RENDERING: 'rendering',
  RENDERING_PDF_PAGE: 'rendering_pdf_page',
  COMPLETE: 'complete',
  ERROR: 'error'
};
```

## Constraint (제약조건 - MUST NOT)

### 기술적 제약
1. **서버 의존 금지**: 모든 처리는 클라이언트 사이드에서 수행해야 하며, 별도 백엔드 서버를 사용하면 안 됨
2. **프레임워크 사용 금지**: React, Vue, Angular 등의 프레임워크 사용 불가 (순수 JavaScript만 사용)
3. **빌드 도구 사용 금지**: Webpack, Rollup 등의 빌드 도구 사용 불가
4. **파일 원본 수정 금지**: 업로드된 이미지나 PDF 파일 자체를 수정하면 안 됨
5. **PDF 편집 금지**: PDF 내용을 수정하거나 저장하는 기능을 제공하면 안 됨

### 보안 제약
1. **외부 API 호출 금지**: 사용자 이미지나 PDF를 외부 서버로 전송하면 안 됨
2. **로컬 스토리지 저장 제한**: 이미지나 PDF 데이터를 localStorage에 저장하면 안 됨
3. **쿠키 사용 금지**: 어떤 형태의 쿠키도 생성하면 안 됨

### UX 제약
1. **강제 새로고침 금지**: OCR 처리 중 페이지 새로고침을 요구하면 안 됨
2. **팝업 창 사용 금지**: 모든 기능은 단일 페이지 내에서 처리되어야 함
3. **설치 요구 금지**: 브라우저 확장 프로그램이나 추가 소프트웨어 설치를 요구하면 안 됨

### 성능 제약
1. **메모리 누수 방지**: Tesseract.js Worker와 PDF.js Worker는 사용 후 반드시 정리해야 함
2. **대용량 파일 제한**: 10MB 이상의 이미지, 50MB 이상의 PDF는 처리하면 안 됨
3. **동시 처리 제한**: 한 번에 하나의 파일(이미지 또는 PDF)만 처리해야 함
4. **PDF 페이지 제한**: 200페이지 이상의 PDF는 경고 메시지 표시

## Acceptance Tests (테스트 조건)

### 기능 테스트
1. **파일 업로드 테스트**
   - [ ] JPEG 파일 업로드 성공
   - [ ] PNG 파일 업로드 성공
   - [ ] PDF 파일 업로드 성공
   - [ ] 10MB 초과 이미지 업로드 시 에러 메시지 표시
   - [ ] 50MB 초과 PDF 업로드 시 에러 메시지 표시
   - [ ] 지원하지 않는 형식(예: .psd, .doc) 업로드 시 에러 메시지 표시

2. **이미지 OCR 인식 테스트**
   - [ ] 영어 텍스트 인식 정확도 90% 이상
   - [ ] 한국어 텍스트 인식 정확도 85% 이상
   - [ ] 한글+영어 혼합 텍스트 모두 인식
   - [ ] 진행률이 0%에서 100%까지 업데이트

3. **PDF 뷰어 테스트**
   - [ ] PDF 첫 페이지 자동 로딩
   - [ ] 다음/이전 페이지 네비게이션 정상 작동
   - [ ] 페이지 번호 표시 및 직접 입력 이동
   - [ ] 확대/축소 기능 정상 작동
   - [ ] PDF 텍스트 레이어 자동 활성화

4. **텍스트 선택 테스트**
   - [ ] 이미지 OCR 텍스트: 마우스 드래그로 선택 가능
   - [ ] PDF 텍스트: 마우스 드래그로 선택 가능
   - [ ] 마우스 드래그로 여러 단어 선택 가능
   - [ ] Ctrl+A로 현재 페이지 전체 텍스트 선택 가능
   - [ ] 더블클릭으로 단어 선택 가능

5. **복사 기능 테스트**
   - [ ] Ctrl+C로 선택된 텍스트 복사 가능
   - [ ] 우클릭 메뉴에서 복사 가능
   - [ ] 복사된 텍스트가 다른 애플리케이션에 붙여넣기 가능

6. **반응형 테스트**
   - [ ] 320px (모바일) 화면에서 정상 작동
   - [ ] 768px (태블릿) 화면에서 정상 작동
   - [ ] 1920px (데스크톱) 화면에서 정상 작동
   - [ ] 브라우저 크기 변경 시 오버레이 위치 자동 조정

### 브라우저 호환성 테스트
- [ ] Chrome 90+ 정상 작동
- [ ] Firefox 88+ 정상 작동
- [ ] Safari 14+ 정상 작동
- [ ] Edge 90+ 정상 작동
- [ ] 모바일 Chrome 정상 작동
- [ ] 모바일 Safari 정상 작동

### 성능 테스트
- [ ] 1MB 이미지 처리 시간 < 5초
- [ ] 5MB 이미지 처리 시간 < 15초
- [ ] 10MB PDF 로딩 시간 < 3초
- [ ] 30MB PDF 로딩 시간 < 10초
- [ ] PDF 페이지 전환 시간 < 1초
- [ ] 메모리 사용량 500MB 미만
- [ ] Worker 종료 후 메모리 정상 해제

### 에러 처리 테스트
- [ ] 네트워크 오류 시 명확한 에러 메시지
- [ ] OCR 실패 시 재시도 옵션 제공
- [ ] PDF 로드 실패 시 에러 메시지 및 재시도 옵션
- [ ] 손상된 PDF 파일 처리 시 안내 메시지
- [ ] 지원하지 않는 브라우저에서 안내 메시지
- [ ] 이미지/PDF 로드 실패 시 에러 메시지

## SPEC (기본 스펙)

### 시스템 요구사항
- **최소 브라우저 버전**
  - Chrome 90+
  - Firefox 88+
  - Safari 14+
  - Edge 90+

- **필수 브라우저 기능**
  - WebAssembly 지원
  - Web Workers 지원
  - Canvas API 지원
  - Clipboard API 지원

### 파일 제한
- **지원 이미지 형식**: JPEG, PNG, GIF, WebP
- **지원 문서 형식**: PDF
- **최대 파일 크기**:
  - 이미지: 10MB
  - PDF: 50MB
- **최대 이미지 해상도**: 4096 x 4096 픽셀
- **최소 이미지 해상도**: 100 x 100 픽셀
- **PDF 페이지 제한**: 권장 200페이지 이하

### OCR 성능 지표
- **처리 속도**:
  - 1MP 이미지: ~3초
  - 5MP 이미지: ~10초
- **인식 정확도**:
  - 영어: 95% (인쇄체 기준)
  - 한국어: 90% (인쇄체 기준)
- **최소 텍스트 크기**: 12px

### PDF 성능 지표
- **로딩 속도**:
  - 10MB PDF: ~2초
  - 30MB PDF: ~5초
- **페이지 렌더링**: < 500ms/페이지
- **텍스트 레이어 생성**: < 200ms/페이지
- **메모리 사용**: ~50MB (기본) + 파일 크기

### UI/UX 스펙
- **레이아웃**: 반응형 (320px ~ 2560px)
- **색상 모드**: 라이트 모드 (다크 모드는 v2.0에서 지원 예정)
- **애니메이션**: CSS Transitions (60fps)
- **접근성**: WCAG 2.1 Level AA 준수

### 데이터 처리
- **OCR 출력 형식**:
  ```javascript
  {
    words: [{
      text: "단어",
      bbox: { x0, y0, x1, y1 },
      confidence: 0.95
    }],
    lines: [...],
    paragraphs: [...]
  }
  ```
- **좌표계**: 이미지 좌상단 기준 (0,0)
- **인코딩**: UTF-8

### 외부 의존성
- **Tesseract.js**: v6.0.0 (CDN)
  - 코어 라이브러리: ~2.8MB
  - 영어 언어 데이터: ~2MB
  - 한국어 언어 데이터: ~6MB
  - 서브 토탈: ~11MB
- **PDF.js**: v4.0.0 (CDN)
  - 코어 라이브러리: ~2.5MB
  - PDF Worker: ~1.5MB
  - 서브 토탈: ~4MB
- **총 초기 로드**:
  - 이미지 처리 시: ~11MB (압축 시 ~3.5MB)
  - PDF 처리 시: ~4MB (압축 시 ~1.3MB)

### 배포 환경
- **호스팅**: 정적 웹 호스팅 가능 (GitHub Pages, Netlify 등)
- **도메인**: HTTPS 필수 (Clipboard API 사용)
- **CDN 사용**: jsDelivr 또는 unpkg

