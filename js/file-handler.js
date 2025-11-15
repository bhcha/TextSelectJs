/**
 * File Handler
 * 파일 타입 판별 및 적절한 핸들러로 라우팅
 */

class FileHandler {
    constructor() {
        this.supportedFormats = [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'application/pdf'
        ];

        this.currentFile = null;
        this.currentFileType = null;
    }

    /**
     * 파일 유효성 검증
     * @param {File} file - 검증할 파일
     * @returns {Object} {valid: boolean, error: string, type: string}
     */
    validateFile(file) {
        if (!file) {
            return {
                valid: false,
                error: '파일이 선택되지 않았습니다.'
            };
        }

        // 파일 형식 검증
        if (!this.supportedFormats.includes(file.type)) {
            return {
                valid: false,
                error: `지원하지 않는 파일 형식입니다.\n지원 형식: JPEG, PNG, GIF, WebP, PDF`
            };
        }

        // 파일 타입 판별
        const fileType = Utils.getFileType(file.type);

        // 파일 크기 검증
        const sizeValidation = Utils.validateFileSize(file, fileType);
        if (!sizeValidation.valid) {
            return {
                valid: false,
                error: sizeValidation.error
            };
        }

        return {
            valid: true,
            type: fileType
        };
    }

    /**
     * 파일 처리
     * @param {File} file - 처리할 파일
     * @returns {Promise} 처리 결과
     */
    async processFile(file) {
        // 파일 검증
        const validation = this.validateFile(file);

        if (!validation.valid) {
            throw new Error(validation.error);
        }

        this.currentFile = file;
        this.currentFileType = validation.type;

        // 파일 정보 표시
        Utils.showFileInfo(file.name, file.size);

        // 파일 타입에 따라 적절한 핸들러로 라우팅
        switch (validation.type) {
            case 'image':
                return await this.processImage(file);

            case 'pdf':
                return await this.processPDF(file);

            default:
                throw new Error('알 수 없는 파일 타입입니다.');
        }
    }

    /**
     * 이미지 파일 처리
     * @param {File} file - 이미지 파일
     * @returns {Promise}
     */
    async processImage(file) {
        // ImageHandler가 정의되어 있는지 확인
        if (typeof window.imageHandler === 'undefined') {
            throw new Error('ImageHandler가 초기화되지 않았습니다.');
        }

        // 진행 상태 표시
        Utils.showProgress('이미지 로딩 중...');

        try {
            // 이미지 로드
            await window.imageHandler.loadImage(file);

            // OCR 처리
            if (typeof window.ocrHandler !== 'undefined') {
                await window.ocrHandler.recognizeImage(file);
            } else {
                throw new Error('OCRHandler가 초기화되지 않았습니다.');
            }

            // 진행 상태 숨기기
            Utils.hideProgress();

            // 업로드 영역 숨기기
            Utils.hideElement('upload-area');

            // 컨텐츠 영역 표시
            Utils.showElement('content-area');

            // PDF 컨테이너 숨기고 이미지 컨테이너 표시
            const imageContainer = document.getElementById('image-container');
            const pdfContainer = document.getElementById('pdf-container');

            if (imageContainer) imageContainer.style.display = 'block';
            if (pdfContainer) pdfContainer.style.display = 'none';

            // 성공 메시지
            Utils.showToast('이미지 처리가 완료되었습니다.', 'success');

        } catch (error) {
            Utils.hideProgress();
            throw error;
        }
    }

    /**
     * PDF 파일 처리
     * @param {File} file - PDF 파일
     * @returns {Promise}
     */
    async processPDF(file) {
        // PDFHandler가 정의되어 있는지 확인
        if (typeof window.pdfHandler === 'undefined') {
            throw new Error('PDFHandler가 초기화되지 않았습니다.');
        }

        // 진행 상태 표시
        Utils.showProgress('PDF 로딩 중...');

        try {
            // PDF Handler 초기화 (첫 실행 시)
            await window.pdfHandler.initialize();

            // PDF 로드 및 렌더링
            const pdfInfo = await window.pdfHandler.loadPDF(file);

            // 진행 상태 숨기기
            Utils.hideProgress();

            // 업로드 영역 숨기기
            Utils.hideElement('upload-area');

            // 컨텐츠 영역 표시
            Utils.showElement('content-area');

            // 이미지 컨테이너 숨기고 PDF 컨테이너 표시
            const imageContainer = document.getElementById('image-container');
            const pdfContainer = document.getElementById('pdf-container');

            if (imageContainer) imageContainer.style.display = 'none';
            if (pdfContainer) pdfContainer.style.display = 'block';

            // Info Panel 업데이트 (PDF용)
            this.updatePDFInfoPanel();

            // 성공 메시지
            Utils.showToast(`PDF 로딩 완료: ${pdfInfo.title}`, 'success');

        } catch (error) {
            Utils.hideProgress();
            throw error;
        }
    }

    /**
     * 현재 파일 정보 가져오기
     * @returns {Object} 파일 정보
     */
    getCurrentFileInfo() {
        return {
            file: this.currentFile,
            type: this.currentFileType
        };
    }

    /**
     * PDF Info Panel 업데이트
     */
    updatePDFInfoPanel() {
        const infoPanel = document.querySelector('.info-panel .info-text');
        if (!infoPanel) return;

        infoPanel.innerHTML = `
            💡 <strong>팁:</strong> PDF의 텍스트를 마우스로 드래그하여 선택하고 복사할 수 있습니다. 브라우저의 PDF 뷰어 컨트롤을 사용하여 페이지 이동, 줌, 인쇄 등을 할 수 있습니다.<br>
            📄 <strong>PDF 기능:</strong> 텍스트 선택/복사, 페이지 네비게이션, 확대/축소, 인쇄, 다운로드 - 모두 브라우저 내장 기능 사용
        `;
    }

    /**
     * 핸들러 리셋
     */
    reset() {
        this.currentFile = null;
        this.currentFileType = null;

        // PDF Handler 리셋
        if (window.pdfHandler) {
            window.pdfHandler.reset();
        }

        Utils.resetContentArea();
    }
}
