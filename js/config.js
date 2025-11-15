/**
 * 애플리케이션 설정 파일
 * 모든 상수와 설정값을 중앙에서 관리
 */

const CONFIG = {
    // 파일 형식
    SUPPORTED_FORMATS: {
        IMAGE: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        PDF: ['application/pdf']
    },

    // 파일 크기 제한 (bytes)
    MAX_FILE_SIZE: {
        IMAGE: 10 * 1024 * 1024,  // 10MB
        PDF: 50 * 1024 * 1024     // 50MB
    },

    // OCR 설정
    OCR: {
        LANGUAGES: ['kor', 'eng'],
        MIN_CONFIDENCE: 30,

        // 진행률 범위
        PROGRESS: {
            CORE_LOAD: { start: 10, end: 30 },
            INITIALIZATION: { start: 30, end: 70 },
            LANGUAGE_DATA: { start: 30, end: 70 },
            LOADED: 80,
            RECOGNITION: { start: 80, end: 100 }
        }
    },

    // 오버레이 설정
    OVERLAY: {
        FONT_SIZE: {
            MIN: 10,
            MAX: 100,
            RATIO: 0.8  // 높이의 80%
        }
    },

    // PDF 뷰어 설정
    PDF_VIEWER: {
        DEFAULT_OPTIONS: {
            toolbar: 0,        // 툴바 숨김
            navpanes: 0,       // 사이드 패널 숨김
            scrollbar: 1,      // 스크롤바 표시
            view: 'FitH',      // 페이지 가로 맞춤
            pagemode: 'none'   // 패널 모드
        }
    },

    // UI 요소 ID
    ELEMENT_IDS: {
        // 메인 영역
        UPLOAD_AREA: 'upload-area',
        PROGRESS_AREA: 'progress-area',
        CONTENT_AREA: 'content-area',
        ERROR_AREA: 'error-area',

        // 업로드
        UPLOAD_BOX: 'upload-box',
        FILE_INPUT: 'file-input',
        FILE_SELECT_BTN: 'file-select-btn',

        // 진행률
        PROGRESS_STATUS: 'progress-status',
        PROGRESS_PERCENT: 'progress-percent',
        PROGRESS_FILL: 'progress-fill',
        CANCEL_BTN: 'cancel-btn',

        // 컨텐츠
        FILE_INFO: 'file-info',
        CLOSE_FILE_BTN: 'close-file-btn',

        // 이미지
        IMAGE_CONTAINER: 'image-container',
        SOURCE_IMAGE: 'source-image',
        IMAGE_OVERLAY_LAYER: 'image-overlay-layer',

        // PDF
        PDF_CONTAINER: 'pdf-container',
        PDF_EMBED: 'pdf-embed',

        // 에러
        ERROR_TITLE: 'error-title',
        ERROR_MESSAGE: 'error-message',
        RETRY_BTN: 'retry-btn',

        // 토스트
        TOAST_CONTAINER: 'toast-container'
    },

    // CSS 클래스명
    CSS_CLASSES: {
        HIDDEN: 'hidden',
        DRAG_OVER: 'drag-over',
        SELECTED: 'selected',
        TEXT_OVERLAY: 'text-overlay',
        TOAST: 'toast',
        TOAST_SUCCESS: 'toast-success',
        TOAST_ERROR: 'toast-error',
        TOAST_INFO: 'toast-info'
    },

    // 메시지
    MESSAGES: {
        // OCR
        OCR_INIT: 'OCR 엔진 초기화 중...',
        OCR_CORE_LOAD: 'OCR 코어 로딩 중...',
        OCR_INITIALIZING: 'OCR 초기화 중...',
        OCR_LANG_LOAD: '언어 데이터 로딩 중...',
        OCR_READY: 'OCR 엔진 준비 완료',
        OCR_RECOGNIZING: '텍스트 인식 중...',

        // 이미지
        IMAGE_LOADING: '이미지 로딩 중...',
        IMAGE_PROCESSING: '이미지 처리 중...',
        IMAGE_COMPLETE: '이미지 처리가 완료되었습니다.',

        // PDF
        PDF_LOADING: 'PDF 로딩 중...',
        PDF_READING: 'PDF 파일 읽는 중...',
        PDF_DISPLAYING: 'PDF 표시 중...',
        PDF_COMPLETE: 'PDF 로드 완료',

        // 진행
        PROCESSING: '처리 중...',
        CANCELLING: '취소 중...',

        // 에러
        ERROR_TITLE: '오류가 발생했습니다',
        FILE_PROCESSING_ERROR: '파일 처리 오류',
        OCR_ERROR: 'OCR 처리 오류',
        PDF_ERROR: 'PDF 로드 실패',

        // 검증
        VALIDATION_NO_FILE: '파일이 선택되지 않았습니다.',
        VALIDATION_UNSUPPORTED_FORMAT: '지원하지 않는 파일 형식입니다.\n지원 형식: JPEG, PNG, GIF, WebP, PDF',
        VALIDATION_FILE_TOO_LARGE_IMAGE: '이미지 파일은 10MB 이하만 업로드 가능합니다.',
        VALIDATION_FILE_TOO_LARGE_PDF: 'PDF 파일은 50MB 이하만 업로드 가능합니다.',

        // 복사
        COPY_SUCCESS: '복사됨',
        COPY_FAILED: '클립보드 복사 실패',

        // Info Panel
        INFO_TIP_IMAGE: '💡 <strong>팁:</strong> 마우스로 텍스트를 드래그하여 선택하고 Ctrl+C (또는 ⌘+C)로 복사할 수 있습니다. 다른 파일을 드래그앤드롭하여 변경할 수 있습니다.',
        INFO_TIP_PDF: '💡 <strong>팁:</strong> PDF의 텍스트를 마우스로 드래그하여 선택하고 복사할 수 있습니다. 브라우저의 PDF 뷰어 컨트롤을 사용하여 페이지 이동, 줌, 인쇄 등을 할 수 있습니다.',
        INFO_OCR_RESULT: '📊 <strong>인식 결과:</strong> {wordCount}개 단어 인식 완료 | 평균 정확도: {avgConfidence}%',
        INFO_PDF_FEATURES: '📄 <strong>PDF 기능:</strong> 텍스트 선택/복사, 페이지 네비게이션, 확대/축소, 인쇄, 다운로드 - 모두 브라우저 내장 기능 사용'
    },

    // 이벤트명
    EVENTS: {
        DRAG_ENTER: 'dragenter',
        DRAG_OVER: 'dragover',
        DRAG_LEAVE: 'dragleave',
        DROP: 'drop',
        CHANGE: 'change',
        CLICK: 'click'
    },

    // 파일 타입
    FILE_TYPES: {
        IMAGE: 'image',
        PDF: 'pdf'
    },

    // 유틸리티
    DEBOUNCE_DELAY: 250,  // ms
    TOAST_DURATION: 3000  // ms
};

// 읽기 전용으로 고정
Object.freeze(CONFIG);
