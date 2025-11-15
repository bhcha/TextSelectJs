/**
 * Main Application
 * 애플리케이션 진입점 및 전체 흐름 관리
 */

class App {
    constructor() {
        // 핸들러 인스턴스
        this.fileHandler = null;
        this.imageHandler = null;
        this.ocrHandler = null;
        this.pdfHandler = null;
        this.overlayManager = null;

        // DOM 요소
        this.elements = {};

        // 상태
        this.isProcessing = false;
    }

    /**
     * 애플리케이션 초기화
     */
    async init() {
        try {
            console.log('ImgTextSelectJS 초기화 중...');

            // DOM 요소 캐싱
            this.cacheElements();

            // 핸들러 초기화
            this.initHandlers();

            // 이벤트 리스너 설정
            this.setupEventListeners();

            // 초기 화면 설정
            this.setupInitialView();

            console.log('ImgTextSelectJS 초기화 완료');
            Utils.showToast('이미지와 PDF에서 텍스트를 선택하고 복사하세요', 'success');

        } catch (error) {
            console.error('초기화 오류:', error);
            Utils.showError('초기화 오류', error.message);
        }
    }

    /**
     * DOM 요소 캐싱
     */
    cacheElements() {
        this.elements = {
            // 업로드
            uploadArea: document.getElementById('upload-area'),
            uploadBox: document.querySelector('.upload-box'),
            fileInput: document.getElementById('file-input'),
            fileSelectBtn: document.getElementById('file-select-btn'),

            // 진행 상태
            progressArea: document.getElementById('progress-area'),
            cancelBtn: document.getElementById('cancel-btn'),

            // 컨텐츠
            contentArea: document.getElementById('content-area'),
            closeFileBtn: document.getElementById('close-file-btn'),

            // PDF 컨트롤
            pdfControls: document.getElementById('pdf-controls'),
            prevPageBtn: document.getElementById('prev-page-btn'),
            nextPageBtn: document.getElementById('next-page-btn'),
            pageInput: document.getElementById('page-input'),
            zoomInBtn: document.getElementById('zoom-in-btn'),
            zoomOutBtn: document.getElementById('zoom-out-btn'),

            // 에러
            errorArea: document.getElementById('error-area'),
            retryBtn: document.getElementById('retry-btn')
        };
    }

    /**
     * 핸들러 초기화
     */
    initHandlers() {
        // 의존성 주입 순서 중요 (의존성이 없는 것부터)
        this.imageHandler = new ImageHandler();
        this.pdfHandler = new PDFHandler();
        this.overlayManager = new OverlayManager(this.imageHandler);

        // 순환 의존성 해결: imageHandler에 overlayManager 설정
        this.imageHandler.setOverlayManager(this.overlayManager);

        this.ocrHandler = new OCRHandler(this.overlayManager, this.imageHandler);
        this.fileHandler = new FileHandler(this.imageHandler, this.ocrHandler, this.pdfHandler, this.overlayManager);

        console.log('모든 핸들러 초기화 완료 (의존성 주입)');
    }

    /**
     * 이벤트 리스너 설정
     */
    setupEventListeners() {
        // 파일 선택 버튼
        this.elements.fileSelectBtn?.addEventListener('click', () => {
            this.elements.fileInput?.click();
        });

        // 파일 입력
        this.elements.fileInput?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.handleFileSelect(file);
            }
        });

        // 드래그앤드롭 (업로드 영역 + 컨텐츠 영역)
        this.setupDragAndDrop();

        // 닫기 버튼
        this.elements.closeFileBtn?.addEventListener('click', () => {
            this.resetApp();
        });

        // 재시도 버튼
        this.elements.retryBtn?.addEventListener('click', () => {
            this.resetApp();
        });

        // 취소 버튼
        this.elements.cancelBtn?.addEventListener('click', () => {
            this.cancelProcessing();
        });

        // PDF 컨트롤
        this.setupPDFControls();

        console.log('이벤트 리스너 설정 완료');
    }

    /**
     * 드래그앤드롭 설정
     */
    setupDragAndDrop() {
        const uploadBox = this.elements.uploadBox;
        const contentArea = this.elements.contentArea;

        // 업로드 박스에 드래그앤드롭
        if (uploadBox) {
            this.setupDropZone(uploadBox, true);
        }

        // 컨텐츠 영역에도 드래그앤드롭 (파일 대체용)
        if (contentArea) {
            this.setupDropZone(contentArea, false);
        }

        // 전체 body에 드래그 방지 (기본 동작 방지)
        ['dragenter', 'dragover', 'drop'].forEach(eventName => {
            document.body.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });
    }

    /**
     * 드롭 존 설정
     * @param {HTMLElement} element - 드롭 존 요소
     * @param {boolean} showVisualFeedback - 시각적 피드백 표시 여부
     */
    setupDropZone(element, showVisualFeedback = false) {
        // 드래그 오버
        ['dragenter', 'dragover'].forEach(eventName => {
            element.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (showVisualFeedback) {
                    element.classList.add('drag-over');
                }
            });
        });

        // 드래그 아웃
        ['dragleave', 'drop'].forEach(eventName => {
            element.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (showVisualFeedback) {
                    element.classList.remove('drag-over');
                }
            });
        });

        // 드롭
        element.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });
    }

    /**
     * PDF 컨트롤 설정
     * 브라우저 네이티브 PDF 뷰어를 사용하므로 별도 컨트롤 불필요
     */
    setupPDFControls() {
        // 브라우저 네이티브 PDF 뷰어가 자체 컨트롤을 제공
        // 페이지 네비게이션, 줌, 검색 등 모두 내장
    }

    /**
     * 초기 화면 설정
     */
    setupInitialView() {
        Utils.hideAllContentAreas();
        Utils.showElement('upload-area');
    }

    /**
     * 파일 선택 처리
     * @param {File} file - 선택된 파일
     */
    async handleFileSelect(file) {
        if (this.isProcessing) {
            Utils.showToast('이미 파일을 처리 중입니다.', 'warning');
            return;
        }

        try {
            this.isProcessing = true;

            // 에러 영역 숨기기
            Utils.hideError();

            // 파일 처리
            await this.fileHandler.processFile(file);

        } catch (error) {
            console.error('파일 처리 오류:', error);
            Utils.showError('파일 처리 오류', error.message);
            Utils.showToast(error.message, 'error');
        } finally {
            this.isProcessing = false;
            // 파일 입력 초기화
            if (this.elements.fileInput) {
                this.elements.fileInput.value = '';
            }
        }
    }

    /**
     * 처리 취소
     */
    async cancelProcessing() {
        if (!this.isProcessing) return;

        console.log('처리 취소');
        this.isProcessing = false;

        // OCR Worker 종료
        if (this.ocrHandler) {
            await this.ocrHandler.terminate();
        }

        // 초기화
        this.resetApp();

        Utils.showToast('처리가 취소되었습니다.', 'warning');
    }

    /**
     * 애플리케이션 리셋
     */
    resetApp() {
        console.log('애플리케이션 리셋');

        // 핸들러 리셋
        this.fileHandler?.reset();
        this.imageHandler?.reset();
        this.overlayManager?.clearOverlays();

        // UI 리셋
        Utils.resetContentArea();
        this.setupInitialView();

        // 상태 초기화
        this.isProcessing = false;

        // 파일 입력 초기화
        if (this.elements.fileInput) {
            this.elements.fileInput.value = '';
        }
    }
}

// 애플리케이션 인스턴스 생성 및 초기화
let app;

// DOM 로드 완료 시 초기화
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        app = new App();
        app.init();
    });
} else {
    app = new App();
    app.init();
}

// 전역 접근을 위해 window에 할당
window.app = app;
