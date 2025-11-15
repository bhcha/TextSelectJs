/**
 * PDF Handler (브라우저 네이티브 뷰어 사용)
 * PDF 파일을 브라우저 내장 뷰어로 표시
 */

class PDFHandler {
    constructor() {
        this.currentPDF = null;
        this.pdfBlobUrl = null;
        this.embedElement = null;

        // PDF 뷰어 설정 (URL 매개변수)
        this.viewerOptions = {
            toolbar: 0,        // 툴바 숨김 (0: 숨김, 1: 표시)
            navpanes: 0,       // 사이드 패널 숨김 (0: 숨김, 1: 표시)
            scrollbar: 1,      // 스크롤바 표시 (0: 숨김, 1: 표시)
            view: 'FitH',      // 페이지 가로 맞춤 (Fit, FitH, FitV)
            pagemode: 'none'   // 패널 모드 (none, thumbs, bookmarks)
        };
    }

    /**
     * PDF Handler 초기화
     * @returns {Promise}
     */
    async initialize() {
        try {
            console.log('PDF Handler 초기화 중...');

            // embed 요소 가져오기
            this.embedElement = document.getElementById('pdf-embed');

            if (!this.embedElement) {
                throw new Error('PDF embed 요소를 찾을 수 없습니다.');
            }

            console.log('PDF Handler 초기화 완료');
            return true;

        } catch (error) {
            console.error('PDF Handler 초기화 오류:', error);
            throw new Error(`PDF Handler 초기화 실패: ${error.message}`);
        }
    }

    /**
     * PDF 파일 로드
     * @param {File} file - PDF 파일
     * @returns {Promise}
     */
    async loadPDF(file) {
        try {
            console.log('PDF 로딩 중...', file.name);
            Utils.updateProgress(30, 'PDF 파일 읽는 중...');

            // 이전 Blob URL 정리
            if (this.pdfBlobUrl) {
                URL.revokeObjectURL(this.pdfBlobUrl);
            }

            // 파일을 Blob URL로 변환
            this.pdfBlobUrl = URL.createObjectURL(file);
            this.currentPDF = file;

            Utils.updateProgress(70, 'PDF 표시 중...');

            // URL 매개변수 생성
            const params = this.buildURLParameters();
            const pdfUrl = `${this.pdfBlobUrl}${params}`;

            // embed 요소에 PDF URL 설정
            this.embedElement.src = pdfUrl;

            Utils.updateProgress(100, 'PDF 로드 완료');

            console.log('PDF 로드 완료:', {
                fileName: file.name,
                fileSize: file.size,
                blobUrl: this.pdfBlobUrl,
                params: params
            });

            return {
                title: file.name
            };

        } catch (error) {
            console.error('PDF 로드 오류:', error);
            throw new Error(`PDF 로드 실패: ${error.message}`);
        }
    }

    /**
     * URL 매개변수 생성
     * @returns {string} URL 매개변수 문자열
     */
    buildURLParameters() {
        const params = [];

        // toolbar
        if (this.viewerOptions.toolbar !== undefined) {
            params.push(`toolbar=${this.viewerOptions.toolbar}`);
        }

        // navpanes
        if (this.viewerOptions.navpanes !== undefined) {
            params.push(`navpanes=${this.viewerOptions.navpanes}`);
        }

        // scrollbar
        if (this.viewerOptions.scrollbar !== undefined) {
            params.push(`scrollbar=${this.viewerOptions.scrollbar}`);
        }

        // view
        if (this.viewerOptions.view) {
            params.push(`view=${this.viewerOptions.view}`);
        }

        // pagemode
        if (this.viewerOptions.pagemode) {
            params.push(`pagemode=${this.viewerOptions.pagemode}`);
        }

        return params.length > 0 ? `#${params.join('&')}` : '';
    }

    /**
     * 뷰어 옵션 설정
     * @param {Object} options - 뷰어 옵션
     */
    setViewerOptions(options) {
        this.viewerOptions = {
            ...this.viewerOptions,
            ...options
        };

        console.log('PDF 뷰어 옵션 업데이트:', this.viewerOptions);

        // 이미 로드된 PDF가 있으면 다시 로드
        if (this.currentPDF && this.pdfBlobUrl) {
            const params = this.buildURLParameters();
            const pdfUrl = `${this.pdfBlobUrl}${params}`;
            this.embedElement.src = pdfUrl;
            console.log('PDF 다시 로드 (새 옵션 적용):', params);
        }
    }

    /**
     * 현재 뷰어 옵션 가져오기
     * @returns {Object} 현재 뷰어 옵션
     */
    getViewerOptions() {
        return { ...this.viewerOptions };
    }

    /**
     * 리셋
     */
    reset() {
        // Blob URL 정리
        if (this.pdfBlobUrl) {
            URL.revokeObjectURL(this.pdfBlobUrl);
            this.pdfBlobUrl = null;
        }

        // embed src 제거
        if (this.embedElement) {
            this.embedElement.src = '';
        }

        this.currentPDF = null;

        console.log('PDF Handler 리셋 완료');
    }
}
