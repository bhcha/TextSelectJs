/**
 * Utility Functions
 * 공통으로 사용되는 유틸리티 함수들
 */

const Utils = {
    /**
     * 파일 크기를 읽기 쉬운 형식으로 변환
     * @param {number} bytes - 바이트 단위 크기
     * @returns {string} 포맷된 크기 문자열
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    },

    /**
     * 좌표 변환 함수 (이미지 크기 변경 시 오버레이 위치 재계산)
     * @param {Object} bbox - 바운딩 박스 {x0, y0, x1, y1}
     * @param {Object} scale - 스케일 {x, y}
     * @returns {Object} 변환된 좌표
     */
    transformCoordinates(bbox, scale) {
        return {
            left: bbox.x0 * scale.x,
            top: bbox.y0 * scale.y,
            width: (bbox.x1 - bbox.x0) * scale.x,
            height: (bbox.y1 - bbox.y0) * scale.y
        };
    },

    /**
     * 디바운스 함수
     * @param {Function} func - 실행할 함수
     * @param {number} wait - 대기 시간 (ms)
     * @returns {Function} 디바운스된 함수
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * 스로틀 함수
     * @param {Function} func - 실행할 함수
     * @param {number} limit - 제한 시간 (ms)
     * @returns {Function} 스로틀된 함수
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * 토스트 알림 표시
     * @param {string} message - 메시지 내용
     * @param {string} type - 타입 (success, error, warning)
     * @param {number} duration - 표시 시간 (ms)
     */
    showToast(message, type = 'success', duration = CONFIG.TOAST_DURATION) {
        const container = document.getElementById(CONFIG.ELEMENT_IDS.TOAST_CONTAINER);
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `${CONFIG.CSS_CLASSES.TOAST} ${type}`;
        toast.textContent = message;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    /**
     * 에러 메시지 표시
     * @param {string} title - 에러 제목
     * @param {string} message - 에러 메시지
     */
    showError(title, message) {
        const errorArea = document.getElementById(CONFIG.ELEMENT_IDS.ERROR_AREA);
        const errorTitle = document.getElementById(CONFIG.ELEMENT_IDS.ERROR_TITLE);
        const errorMessage = document.getElementById(CONFIG.ELEMENT_IDS.ERROR_MESSAGE);

        if (errorTitle) errorTitle.textContent = title;
        if (errorMessage) errorMessage.textContent = message;
        if (errorArea) errorArea.classList.remove(CONFIG.CSS_CLASSES.HIDDEN);

        // 다른 영역 숨기기
        this.hideElement(CONFIG.ELEMENT_IDS.UPLOAD_AREA);
        this.hideElement(CONFIG.ELEMENT_IDS.PROGRESS_AREA);
        this.hideElement(CONFIG.ELEMENT_IDS.CONTENT_AREA);
    },

    /**
     * 에러 영역 숨기기
     */
    hideError() {
        this.hideElement(CONFIG.ELEMENT_IDS.ERROR_AREA);
    },

    /**
     * 엘리먼트 표시
     * @param {string} elementId - 엘리먼트 ID
     */
    showElement(elementId) {
        const element = document.getElementById(elementId);
        if (element) element.classList.remove(CONFIG.CSS_CLASSES.HIDDEN);
    },

    /**
     * 엘리먼트 숨기기
     * @param {string} elementId - 엘리먼트 ID
     */
    hideElement(elementId) {
        const element = document.getElementById(elementId);
        if (element) element.classList.add(CONFIG.CSS_CLASSES.HIDDEN);
    },

    /**
     * 모든 컨텐츠 영역 숨기기
     */
    hideAllContentAreas() {
        this.hideElement(CONFIG.ELEMENT_IDS.UPLOAD_AREA);
        this.hideElement(CONFIG.ELEMENT_IDS.PROGRESS_AREA);
        this.hideElement(CONFIG.ELEMENT_IDS.CONTENT_AREA);
        this.hideElement(CONFIG.ELEMENT_IDS.ERROR_AREA);
    },

    /**
     * 진행률 업데이트
     * @param {number} percent - 진행률 (0-100)
     * @param {string} status - 상태 메시지
     */
    updateProgress(percent, status) {
        const progressFill = document.getElementById(CONFIG.ELEMENT_IDS.PROGRESS_FILL);
        const progressPercent = document.getElementById(CONFIG.ELEMENT_IDS.PROGRESS_PERCENT);
        const progressStatus = document.getElementById(CONFIG.ELEMENT_IDS.PROGRESS_STATUS);

        if (progressFill) progressFill.style.width = `${percent}%`;
        if (progressPercent) progressPercent.textContent = `${Math.round(percent)}%`;
        if (progressStatus) progressStatus.textContent = status;
    },

    /**
     * 진행률 표시 시작
     * @param {string} initialStatus - 초기 상태 메시지
     */
    showProgress(initialStatus = CONFIG.MESSAGES.PROCESSING) {
        this.hideAllContentAreas();
        this.showElement(CONFIG.ELEMENT_IDS.PROGRESS_AREA);
        this.updateProgress(0, initialStatus);
    },

    /**
     * 진행률 숨기기
     */
    hideProgress() {
        this.hideElement(CONFIG.ELEMENT_IDS.PROGRESS_AREA);
    },

    /**
     * 파일 확장자 추출
     * @param {string} filename - 파일명
     * @returns {string} 확장자 (소문자)
     */
    getFileExtension(filename) {
        return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase();
    },

    /**
     * MIME 타입으로 파일 타입 판별
     * @param {string} mimeType - MIME 타입
     * @returns {string} 'image' | 'pdf' | 'unknown'
     */
    getFileType(mimeType) {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType === 'application/pdf') return 'pdf';
        return 'unknown';
    },

    /**
     * 파일 크기 검증
     * @param {File} file - 파일 객체
     * @param {string} type - 파일 타입
     * @returns {Object} {valid: boolean, error: string}
     */
    validateFileSize(file, type) {
        const maxSizes = {
            image: CONFIG.MAX_FILE_SIZE.IMAGE,
            pdf: CONFIG.MAX_FILE_SIZE.PDF
        };

        const maxSize = maxSizes[type];
        if (!maxSize) {
            return { valid: false, error: CONFIG.MESSAGES.VALIDATION_UNSUPPORTED_FORMAT };
        }

        if (file.size > maxSize) {
            const errorMsg = type === 'image'
                ? CONFIG.MESSAGES.VALIDATION_FILE_TOO_LARGE_IMAGE
                : CONFIG.MESSAGES.VALIDATION_FILE_TOO_LARGE_PDF;
            return {
                valid: false,
                error: errorMsg
            };
        }

        return { valid: true };
    },

    /**
     * 로딩 상태 설정
     * @param {boolean} isLoading - 로딩 중 여부
     */
    setLoading(isLoading) {
        const buttons = document.querySelectorAll('.btn, .btn-icon');
        buttons.forEach(btn => {
            btn.disabled = isLoading;
        });
    },

    /**
     * 컨텐츠 영역 초기화
     */
    resetContentArea() {
        // 이미지 컨테이너 초기화
        const imageContainer = document.getElementById('image-container');
        const sourceImage = document.getElementById('source-image');
        const imageOverlay = document.getElementById('image-overlay-layer');

        if (sourceImage) sourceImage.src = '';
        if (imageOverlay) imageOverlay.innerHTML = '';
        if (imageContainer) imageContainer.style.display = 'none';

        // PDF 컨테이너 초기화
        const pdfContainer = document.getElementById('pdf-container');
        const pdfCanvas = document.getElementById('pdf-canvas');
        const pdfTextLayer = document.getElementById('pdf-text-layer');
        const pdfControls = document.getElementById('pdf-controls');

        if (pdfCanvas) {
            const ctx = pdfCanvas.getContext('2d');
            ctx.clearRect(0, 0, pdfCanvas.width, pdfCanvas.height);
        }
        if (pdfTextLayer) pdfTextLayer.innerHTML = '';
        if (pdfContainer) pdfContainer.style.display = 'none';
        if (pdfControls) pdfControls.style.display = 'none';
    },

    /**
     * 파일 정보 표시
     * @param {string} filename - 파일명
     * @param {number} filesize - 파일 크기
     */
    showFileInfo(filename, filesize) {
        const fileInfo = document.getElementById('file-info');
        if (fileInfo) {
            fileInfo.textContent = `${filename} (${this.formatFileSize(filesize)})`;
        }
    },

    /**
     * CSS 애니메이션 추가
     */
    addSlideOutAnimation() {
        if (!document.getElementById('toast-animation-style')) {
            const style = document.createElement('style');
            style.id = 'toast-animation-style';
            style.textContent = `
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
};

// 페이지 로드 시 애니메이션 스타일 추가
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Utils.addSlideOutAnimation());
} else {
    Utils.addSlideOutAnimation();
}
