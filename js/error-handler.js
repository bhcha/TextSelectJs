/**
 * Error Handler
 * 일관된 에러 처리 및 표시
 */

class ErrorHandler {
    /**
     * 에러 처리
     * @param {Error} error - 에러 객체
     * @param {Object} context - 컨텍스트 정보
     */
    static handle(error, context = {}) {
        const {
            title = CONFIG.MESSAGES.ERROR_TITLE,
            showUI = true,
            showToast = true,
            log = true
        } = context;

        // 콘솔 로깅
        if (log) {
            console.error(`[${title}]`, error);
        }

        // UI 표시
        if (showUI) {
            Utils.showError(title, error.message);
        }

        // 토스트 표시
        if (showToast && !showUI) {
            Utils.showToast(error.message, 'error');
        }

        return error;
    }

    /**
     * 파일 검증 에러
     * @param {string} message - 에러 메시지
     */
    static validationError(message) {
        return new Error(message);
    }

    /**
     * OCR 처리 에러
     * @param {string} message - 에러 메시지
     */
    static ocrError(message) {
        return new Error(`${CONFIG.MESSAGES.OCR_ERROR}: ${message}`);
    }

    /**
     * PDF 처리 에러
     * @param {string} message - 에러 메시지
     */
    static pdfError(message) {
        return new Error(`${CONFIG.MESSAGES.PDF_ERROR}: ${message}`);
    }
}
