/**
 * Overlay Manager
 * 텍스트 오버레이 생성 및 관리
 */

class OverlayManager {
    constructor(imageHandler) {
        this.imageHandler = imageHandler;
        this.overlayElements = [];
        this.scale = { x: 1, y: 1 };
        this.container = null;
        this.ocrData = null;
        this.originalDimensions = null;
    }

    /**
     * 오버레이 생성 (이미지 OCR용)
     * @param {Object} ocrData - OCR 결과 데이터
     * @param {Object} originalDimensions - 원본 이미지 크기 {width, height}
     */
    createOverlays(ocrData, originalDimensions) {
        if (!ocrData || !ocrData.words) {
            console.warn('유효한 OCR 데이터가 없습니다.');
            return;
        }

        // 데이터 저장
        this.ocrData = ocrData;
        this.originalDimensions = originalDimensions;

        // 컨테이너 가져오기
        this.container = document.getElementById(CONFIG.ELEMENT_IDS.IMAGE_OVERLAY_LAYER);

        if (!this.container) {
            console.error('오버레이 컨테이너를 찾을 수 없습니다.');
            return;
        }

        // 기존 오버레이 제거
        this.clearOverlays();

        // 현재 스케일 계산 및 오버레이 레이어 크기 설정
        const dimensions = this.imageHandler.getDimensions();
        this.scale = dimensions.scale;

        // 오버레이 레이어 크기를 실제 표시된 이미지 크기에 맞춤
        const sourceImage = document.getElementById(CONFIG.ELEMENT_IDS.SOURCE_IMAGE);
        if (sourceImage) {
            this.container.style.width = `${sourceImage.offsetWidth}px`;
            this.container.style.height = `${sourceImage.offsetHeight}px`;
        }

        console.log(`${ocrData.words.length}개 단어 오버레이 생성 중...`);
        console.log('Scale:', this.scale);
        console.log('Original dimensions:', originalDimensions);
        console.log('Display dimensions:', this.imageHandler.displayDimensions);

        // 각 단어에 대해 오버레이 생성
        ocrData.words.forEach((word, index) => {
            this.createWordOverlay(word, index);
        });

        console.log(`${this.overlayElements.length}개 오버레이 생성 완료`);

        // 안내 메시지 업데이트 (정확도 포함)
        this.updateInfoPanel(ocrData);
    }

    /**
     * 단어 오버레이 생성
     * @param {Object} word - 단어 데이터
     * @param {number} index - 인덱스
     */
    createWordOverlay(word, index) {
        const overlay = document.createElement('div');
        overlay.className = 'text-overlay';
        overlay.setAttribute('data-word-index', index);
        overlay.setAttribute('data-confidence', Math.round(word.confidence));

        // 텍스트 설정
        overlay.textContent = word.text;

        // 위치 및 크기 계산
        const coords = Utils.transformCoordinates(word.bbox, this.scale);

        // 스타일 적용
        overlay.style.left = `${coords.left}px`;
        overlay.style.top = `${coords.top}px`;
        overlay.style.width = `${coords.width}px`;
        overlay.style.height = `${coords.height}px`;

        // 폰트 크기 자동 조정
        const fontSize = this.calculateFontSize(coords.height);
        overlay.style.fontSize = `${fontSize}px`;
        overlay.style.lineHeight = `${coords.height}px`;

        // 클릭 이벤트 추가
        overlay.addEventListener('click', (e) => {
            e.stopPropagation();
            this.handleWordClick(overlay, word, index);
        });

        // 컨테이너에 추가
        this.container.appendChild(overlay);

        // 배열에 저장
        this.overlayElements.push({
            element: overlay,
            word: word,
            index: index
        });
    }

    /**
     * 폰트 크기 계산
     * @param {number} height - 오버레이 높이
     * @returns {number} 폰트 크기 (px)
     */
    calculateFontSize(height) {
        // 높이의 비율로 폰트 크기 설정
        return Math.max(
            CONFIG.OVERLAY.FONT_SIZE.MIN,
            Math.min(height * CONFIG.OVERLAY.FONT_SIZE.RATIO, CONFIG.OVERLAY.FONT_SIZE.MAX)
        );
    }

    /**
     * 스케일 업데이트 (이미지 크기 변경 시)
     * @param {Object} newDimensions - 새 크기
     * @param {Object} originalDimensions - 원본 크기
     */
    updateScale(newDimensions, originalDimensions) {
        if (!this.ocrData || this.overlayElements.length === 0) {
            return;
        }

        // 새 스케일 계산
        this.scale = {
            x: newDimensions.width / originalDimensions.width,
            y: newDimensions.height / originalDimensions.height
        };

        // 오버레이 레이어 크기 업데이트
        if (this.container) {
            this.container.style.width = `${newDimensions.width}px`;
            this.container.style.height = `${newDimensions.height}px`;
        }

        // 모든 오버레이 위치 업데이트
        this.overlayElements.forEach(item => {
            const coords = Utils.transformCoordinates(item.word.bbox, this.scale);

            item.element.style.left = `${coords.left}px`;
            item.element.style.top = `${coords.top}px`;
            item.element.style.width = `${coords.width}px`;
            item.element.style.height = `${coords.height}px`;

            // 폰트 크기도 재계산
            const fontSize = this.calculateFontSize(coords.height);
            item.element.style.fontSize = `${fontSize}px`;
            item.element.style.lineHeight = `${coords.height}px`;
        });

        console.log('오버레이 스케일 업데이트 완료:', this.scale);
    }

    /**
     * PDF 텍스트 레이어 생성
     * @param {Object} textContent - PDF.js textContent
     * @param {Object} viewport - PDF.js viewport
     */
    createPDFTextLayer(textContent, viewport) {
        const textLayer = document.getElementById('pdf-text-layer');

        if (!textLayer) {
            console.error('PDF 텍스트 레이어 컨테이너를 찾을 수 없습니다.');
            return;
        }

        // 기존 텍스트 레이어 제거
        textLayer.innerHTML = '';

        // PDF.js renderTextLayer 사용 (Phase 4에서 구현 예정)
        console.log('PDF 텍스트 레이어 생성 - Phase 4에서 구현 예정');
    }

    /**
     * 오버레이 초기화
     */
    clearOverlays() {
        // DOM에서 제거
        this.overlayElements.forEach(item => {
            if (item.element && item.element.parentNode) {
                item.element.parentNode.removeChild(item.element);
            }
        });

        // 배열 초기화
        this.overlayElements = [];

        // 컨테이너 비우기
        if (this.container) {
            this.container.innerHTML = '';
        }

        console.log('오버레이 초기화 완료');
    }

    /**
     * 특정 오버레이 하이라이트
     * @param {number} index - 단어 인덱스
     */
    highlightOverlay(index) {
        const item = this.overlayElements.find(item => item.index === index);
        if (item && item.element) {
            item.element.style.backgroundColor = 'rgba(255, 255, 0, 0.6)';
        }
    }

    /**
     * 모든 하이라이트 제거
     */
    clearHighlights() {
        this.overlayElements.forEach(item => {
            if (item.element) {
                item.element.style.backgroundColor = '';
            }
        });
    }

    /**
     * 인식된 전체 텍스트 가져오기
     * @returns {string} 전체 텍스트
     */
    getFullText() {
        if (!this.ocrData) return '';
        return this.ocrData.text || '';
    }

    /**
     * 단어 검색
     * @param {string} query - 검색어
     * @returns {Array} 매칭되는 단어 배열
     */
    searchWords(query) {
        if (!this.ocrData || !query) return [];

        const lowerQuery = query.toLowerCase();

        return this.ocrData.words
            .map((word, index) => ({ ...word, index }))
            .filter(word => word.text.toLowerCase().includes(lowerQuery));
    }

    /**
     * 오버레이 통계
     * @returns {Object} 통계 정보
     */
    getStatistics() {
        if (!this.ocrData) {
            return {
                totalWords: 0,
                totalLines: 0,
                averageConfidence: 0,
                overlayCount: 0
            };
        }

        return {
            totalWords: this.ocrData.metadata?.totalWords || 0,
            totalLines: this.ocrData.metadata?.totalLines || 0,
            averageConfidence: this.ocrData.metadata?.averageConfidence || 0,
            overlayCount: this.overlayElements.length,
            scale: this.scale
        };
    }

    /**
     * 단어 클릭 이벤트 핸들러
     * @param {HTMLElement} overlay - 오버레이 요소
     * @param {Object} word - 단어 데이터
     * @param {number} index - 인덱스
     */
    handleWordClick(overlay, word, index) {
        // 기존 선택 해제
        this.clearSelection();

        // 현재 요소 선택
        overlay.classList.add('selected');

        // 클립보드에 복사 및 토스트 표시
        this.copyToClipboard(word.text, word.confidence);
    }

    /**
     * 클립보드에 텍스트 복사
     * @param {string} text - 복사할 텍스트
     * @param {number} confidence - 정확도 (선택적)
     */
    async copyToClipboard(text, confidence = null) {
        try {
            // HTTPS 환경에서만 Clipboard API 사용 가능
            const isSecureContext = window.isSecureContext || window.location.protocol === 'https:';

            if (isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
                // Clipboard API 사용 (최신 브라우저, HTTPS)
                await navigator.clipboard.writeText(text);
                console.log('클립보드에 복사됨 (Clipboard API):', text);

                if (typeof Utils !== 'undefined' && Utils.showToast) {
                    const message = confidence !== null
                        ? `"${text}" 복사됨 (정확도: ${Math.round(confidence)}%)`
                        : `"${text}" 복사됨`;
                    Utils.showToast(message, 'success');
                }
            } else {
                // 폴백: HTTP 또는 구형 브라우저
                this.copyToClipboardFallback(text, confidence);
            }
        } catch (error) {
            console.error('클립보드 복사 실패:', error);
            // 폴백 시도
            this.copyToClipboardFallback(text, confidence);
        }
    }

    /**
     * 클립보드 복사 폴백 (HTTP 환경 또는 구형 브라우저)
     * @param {string} text - 복사할 텍스트
     * @param {number} confidence - 정확도 (선택적)
     */
    copyToClipboardFallback(text, confidence = null) {
        try {
            // 임시 textarea 생성
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.top = '0';
            textarea.style.left = '0';
            textarea.style.width = '2em';
            textarea.style.height = '2em';
            textarea.style.padding = '0';
            textarea.style.border = 'none';
            textarea.style.outline = 'none';
            textarea.style.boxShadow = 'none';
            textarea.style.background = 'transparent';
            textarea.style.opacity = '0';

            document.body.appendChild(textarea);

            // 포커스 및 선택
            textarea.focus();
            textarea.select();

            // iOS 대응
            if (navigator.userAgent.match(/ipad|iphone/i)) {
                const range = document.createRange();
                range.selectNodeContents(textarea);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                textarea.setSelectionRange(0, 999999);
            }

            // 복사 실행
            const successful = document.execCommand('copy');

            // 정리
            document.body.removeChild(textarea);

            if (successful) {
                console.log('클립보드에 복사됨 (폴백):', text);

                // 토스트 메시지 표시
                if (typeof Utils !== 'undefined' && typeof Utils.showToast === 'function') {
                    const message = confidence !== null
                        ? `"${text}" 복사됨 (정확도: ${Math.round(confidence)}%)`
                        : `"${text}" 복사됨`;
                    Utils.showToast(message, 'success');
                } else {
                    console.warn('Utils.showToast를 사용할 수 없습니다.');
                }
            } else {
                throw new Error('execCommand("copy") 실패');
            }
        } catch (error) {
            console.error('클립보드 복사 폴백 실패:', error);

            if (typeof Utils !== 'undefined' && typeof Utils.showToast === 'function') {
                Utils.showToast('클립보드 복사 실패', 'error');
            } else {
                alert(`복사 실패: ${error.message}`);
            }
        }
    }

    /**
     * 선택 해제
     */
    clearSelection() {
        this.overlayElements.forEach(item => {
            if (item.element) {
                item.element.classList.remove('selected');
            }
        });
    }

    /**
     * Info Panel 업데이트 (안내 메시지 + 정확도)
     * @param {Object} ocrData - OCR 결과 데이터
     */
    updateInfoPanel(ocrData) {
        const infoPanel = document.querySelector('.info-panel .info-text');
        if (!infoPanel) return;

        const wordCount = ocrData.words.length;
        const avgConfidence = ocrData.metadata?.averageConfidence || 0;

        const resultMessage = CONFIG.MESSAGES.INFO_OCR_RESULT
            .replace('{wordCount}', wordCount)
            .replace('{avgConfidence}', avgConfidence);

        infoPanel.innerHTML = `
            ${CONFIG.MESSAGES.INFO_TIP_IMAGE}<br>
            ${resultMessage}
        `;
    }

    /**
     * 현재 상태
     * @returns {Object} 상태 정보
     */
    getStatus() {
        return {
            hasOverlays: this.overlayElements.length > 0,
            overlayCount: this.overlayElements.length,
            scale: this.scale,
            hasOCRData: this.ocrData !== null
        };
    }
}
