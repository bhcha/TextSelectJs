/**
 * Image Handler
 * 이미지 로드 및 표시
 */

class ImageHandler {
    constructor() {
        this.overlayManager = null;
        this.currentImage = null;
        this.originalDimensions = { width: 0, height: 0 };
        this.displayDimensions = { width: 0, height: 0 };
    }

    /**
     * OverlayManager 설정 (순환 의존성 해결)
     * @param {OverlayManager} overlayManager - 오버레이 매니저
     */
    setOverlayManager(overlayManager) {
        this.overlayManager = overlayManager;
    }

    /**
     * 이미지 로드
     * @param {File} file - 이미지 파일
     * @returns {Promise} 로드 완료 Promise
     */
    async loadImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                const img = new Image();

                img.onload = () => {
                    try {
                        // 원본 크기 저장
                        this.originalDimensions = {
                            width: img.naturalWidth,
                            height: img.naturalHeight
                        };

                        this.currentImage = img;

                        // 이미지 표시
                        this.displayImage(e.target.result);

                        resolve({
                            width: img.naturalWidth,
                            height: img.naturalHeight,
                            src: e.target.result
                        });
                    } catch (error) {
                        reject(error);
                    }
                };

                img.onerror = () => {
                    reject(new Error('이미지를 로드할 수 없습니다.'));
                };

                img.src = e.target.result;
            };

            reader.onerror = () => {
                reject(new Error('파일을 읽을 수 없습니다.'));
            };

            reader.readAsDataURL(file);
        });
    }

    /**
     * 이미지 표시
     * @param {string} imageSrc - 이미지 소스 (Data URL)
     */
    displayImage(imageSrc) {
        const imageContainer = document.getElementById(CONFIG.ELEMENT_IDS.IMAGE_CONTAINER);
        const sourceImage = document.getElementById(CONFIG.ELEMENT_IDS.SOURCE_IMAGE);
        const pdfContainer = document.getElementById(CONFIG.ELEMENT_IDS.PDF_CONTAINER);
        const pdfControls = document.getElementById('pdf-controls');

        if (!imageContainer || !sourceImage) {
            throw new Error('이미지 컨테이너를 찾을 수 없습니다.');
        }

        // PDF 컨테이너 숨기기
        if (pdfContainer) pdfContainer.style.display = 'none';
        if (pdfControls) pdfControls.style.display = 'none';

        // 이미지 설정
        sourceImage.src = imageSrc;
        sourceImage.onload = () => {
            // 표시된 크기 저장
            this.displayDimensions = {
                width: sourceImage.offsetWidth,
                height: sourceImage.offsetHeight
            };

            // 이미지 컨테이너 표시
            imageContainer.style.display = 'block';
        };

        // 이미지 크기 변경 감지 (반응형)
        const resizeObserver = new ResizeObserver(
            Utils.debounce(() => {
                this.updateDisplayDimensions();
            }, 250)
        );

        resizeObserver.observe(sourceImage);
    }

    /**
     * 표시 크기 업데이트
     */
    updateDisplayDimensions() {
        const sourceImage = document.getElementById(CONFIG.ELEMENT_IDS.SOURCE_IMAGE);
        if (sourceImage) {
            const oldDimensions = { ...this.displayDimensions };

            this.displayDimensions = {
                width: sourceImage.offsetWidth,
                height: sourceImage.offsetHeight
            };

            // 크기가 변경되었으면 오버레이 업데이트
            if (oldDimensions.width !== this.displayDimensions.width ||
                oldDimensions.height !== this.displayDimensions.height) {
                this.updateOverlayScale();
            }
        }
    }

    /**
     * 오버레이 스케일 업데이트
     */
    updateOverlayScale() {
        if (this.overlayManager) {
            const scale = this.getScale();
            this.overlayManager.updateScale(
                this.displayDimensions,
                this.originalDimensions
            );
        }
    }

    /**
     * 현재 스케일 계산
     * @returns {Object} 스케일 {x, y}
     */
    getScale() {
        if (this.originalDimensions.width === 0 || this.originalDimensions.height === 0) {
            return { x: 1, y: 1 };
        }

        return {
            x: this.displayDimensions.width / this.originalDimensions.width,
            y: this.displayDimensions.height / this.originalDimensions.height
        };
    }

    /**
     * 이미지 크기 정보 가져오기
     * @returns {Object} 크기 정보
     */
    getDimensions() {
        return {
            original: { ...this.originalDimensions },
            display: { ...this.displayDimensions },
            scale: this.getScale()
        };
    }

    /**
     * 현재 이미지 가져오기
     * @returns {Image} 현재 이미지 객체
     */
    getCurrentImage() {
        return this.currentImage;
    }

    /**
     * 이미지 핸들러 리셋
     */
    reset() {
        this.currentImage = null;
        this.originalDimensions = { width: 0, height: 0 };
        this.displayDimensions = { width: 0, height: 0 };

        const sourceImage = document.getElementById(CONFIG.ELEMENT_IDS.SOURCE_IMAGE);
        const imageOverlay = document.getElementById(CONFIG.ELEMENT_IDS.IMAGE_OVERLAY_LAYER);
        const imageContainer = document.getElementById(CONFIG.ELEMENT_IDS.IMAGE_CONTAINER);

        if (sourceImage) sourceImage.src = '';
        if (imageOverlay) imageOverlay.innerHTML = '';
        if (imageContainer) imageContainer.style.display = 'none';
    }
}
