/**
 * OCR Handler
 * Tesseract.js를 사용한 이미지 텍스트 인식
 */

class OCRHandler {
    constructor(overlayManager, imageHandler) {
        this.overlayManager = overlayManager;
        this.imageHandler = imageHandler;
        this.worker = null;
        this.languages = CONFIG.OCR.LANGUAGES;
        this.isInitialized = false;
        this.isProcessing = false;
        this.currentProgress = 0;
    }

    /**
     * OCR 엔진 초기화
     * @returns {Promise}
     */
    async initialize() {
        if (this.isInitialized && this.worker) {
            console.log('OCR Worker already initialized');
            return;
        }

        try {
            console.log('OCR Worker 초기화 시작...');
            Utils.updateProgress(5, CONFIG.MESSAGES.OCR_INIT);

            // Tesseract.js 사용 가능 여부 확인
            if (typeof Tesseract === 'undefined') {
                throw new Error('Tesseract.js 라이브러리를 로드할 수 없습니다.');
            }

            // Worker 생성 (v6.0.0: 언어를 createWorker에 직접 전달)
            // 한국어 + 영어
            this.worker = await Tesseract.createWorker(this.languages.join('+'), 1, {
                logger: (m) => {
                    // 진행 상황 로깅
                    if (m.status === 'loading tesseract core') {
                        Utils.updateProgress(CONFIG.OCR.PROGRESS.CORE_LOAD.start, CONFIG.MESSAGES.OCR_CORE_LOAD);
                    } else if (m.status === 'initializing tesseract') {
                        Utils.updateProgress(CONFIG.OCR.PROGRESS.INITIALIZATION.start, CONFIG.MESSAGES.OCR_INITIALIZING);
                    } else if (m.status === 'loading language traineddata') {
                        const percent = CONFIG.OCR.PROGRESS.LANGUAGE_DATA.start + (m.progress * (CONFIG.OCR.PROGRESS.LANGUAGE_DATA.end - CONFIG.OCR.PROGRESS.LANGUAGE_DATA.start));
                        Utils.updateProgress(percent, CONFIG.MESSAGES.OCR_LANG_LOAD);
                    } else if (m.status === 'initializing api') {
                        Utils.updateProgress(75, 'API 초기화 중...');
                    } else if (m.status === 'initialized api') {
                        Utils.updateProgress(80, 'OCR 초기화 완료');
                    }
                }
            });

            this.isInitialized = true;
            console.log('OCR Worker 초기화 완료');

        } catch (error) {
            console.error('OCR 초기화 오류:', error);
            this.isInitialized = false;
            throw new Error(`OCR 초기화 실패: ${error.message}`);
        }
    }

    /**
     * 진행 상황 처리
     * @param {Object} m - Tesseract 로거 메시지
     */
    handleProgress(m) {
        if (m.status === 'recognizing text') {
            const progress = Math.round(m.progress * 100);
            this.currentProgress = progress;

            // 80%부터 100% 사이로 매핑 (초기화는 0-80% 사용)
            const displayProgress = 80 + (progress * 0.2);

            Utils.updateProgress(
                displayProgress,
                `텍스트 인식 중... ${progress}%`
            );
        } else if (m.status) {
            console.log(`OCR: ${m.status}`, m.progress ? `${Math.round(m.progress * 100)}%` : '');
        }
    }

    /**
     * 이미지 텍스트 인식
     * @param {File} imageFile - 이미지 파일
     * @returns {Promise<Object>} OCR 결과
     */
    async recognizeImage(imageFile) {
        if (this.isProcessing) {
            throw new Error('이미 OCR 처리가 진행 중입니다.');
        }

        try {
            this.isProcessing = true;
            this.currentProgress = 0;

            // Worker 초기화 (아직 안 되어 있다면)
            if (!this.isInitialized) {
                await this.initialize();
            }

            console.log('이미지 OCR 시작...');
            Utils.updateProgress(85, '이미지 분석 중...');

            // 파일을 이미지 데이터로 변환
            const imageData = await this.fileToImageData(imageFile);

            Utils.updateProgress(90, '텍스트 인식 중...');

            // OCR 실행
            // v6.0.0: 기본적으로 text만 반환하므로, blocks 옵션을 true로 설정해야 words/lines 정보를 얻을 수 있음
            const result = await this.worker.recognize(imageData, {}, { blocks: true });

            console.log('OCR 원본 결과:', result);

            // 데이터 추출
            const data = result.data;

            // 데이터 구조 상세 출력
            console.log('data 객체:', data);
            console.log('data.blocks:', data.blocks);
            console.log('data.paragraphs:', data.paragraphs);
            console.log('data.lines:', data.lines);
            console.log('data.words:', data.words);

            console.log('OCR 완료:', {
                텍스트길이: data.text ? data.text.length : 0,
                단어수: data.words ? data.words.length : 0,
                신뢰도: data.confidence || 0
            });

            Utils.updateProgress(95, '결과 처리 중...');

            // 결과 처리
            const processedResult = this.processOCRResult(data);

            // 오버레이 생성
            const dimensions = this.imageHandler.getDimensions();
            this.overlayManager.createOverlays(
                processedResult,
                dimensions.original
            );

            Utils.updateProgress(100, 'OCR 완료!');

            // 성공 메시지
            const wordCount = processedResult.words.length;
            const confidence = Math.round(processedResult.confidence);
            Utils.showToast(
                `${wordCount}개 단어 인식 완료 (정확도: ${confidence}%)`,
                'success'
            );

            return processedResult;

        } catch (error) {
            console.error('OCR 처리 오류:', error);
            throw new Error(`OCR 처리 실패: ${error.message}`);
        } finally {
            this.isProcessing = false;
        }
    }

    /**
     * 파일을 이미지 데이터로 변환
     * @param {File} file - 이미지 파일
     * @returns {Promise<string>} 이미지 Data URL
     */
    async fileToImageData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                resolve(e.target.result);
            };

            reader.onerror = () => {
                reject(new Error('파일을 읽을 수 없습니다.'));
            };

            reader.readAsDataURL(file);
        });
    }

    /**
     * OCR 결과 처리 및 정규화
     * @param {Object} data - Tesseract OCR 결과
     * @returns {Object} 처리된 OCR 데이터
     */
    processOCRResult(data) {
        // Tesseract.js v6.0.0: 데이터가 blocks 계층 구조로 제공됨
        const blocks = data.blocks || [];

        // 계층적 데이터 추출
        const allParagraphs = this.extractParagraphs(blocks);
        const allLines = this.extractLines(blocks);
        const allWords = this.extractWords(blocks);

        console.log('추출된 데이터:', {
            words: allWords.length,
            lines: allLines.length,
            paragraphs: allParagraphs.length
        });

        return {
            text: data.text,
            confidence: data.confidence,
            words: allWords,
            lines: allLines,
            paragraphs: allParagraphs,
            metadata: this.createMetadata(allWords, allLines, allParagraphs)
        };
    }

    /**
     * 단락 데이터 추출
     * @param {Array} blocks - OCR blocks
     * @returns {Array} 단락 배열
     */
    extractParagraphs(blocks) {
        const paragraphs = [];

        for (const block of blocks) {
            if (!block.paragraphs) continue;

            for (const para of block.paragraphs) {
                paragraphs.push({
                    text: para.text,
                    confidence: para.confidence,
                    bbox: {
                        x0: para.bbox.x0,
                        y0: para.bbox.y0,
                        x1: para.bbox.x1,
                        y1: para.bbox.y1
                    }
                });
            }
        }

        return paragraphs;
    }

    /**
     * 줄 데이터 추출
     * @param {Array} blocks - OCR blocks
     * @returns {Array} 줄 배열
     */
    extractLines(blocks) {
        const lines = [];

        for (const block of blocks) {
            if (!block.paragraphs) continue;

            for (const para of block.paragraphs) {
                if (!para.lines) continue;

                for (const line of para.lines) {
                    lines.push({
                        text: line.text,
                        confidence: line.confidence,
                        bbox: {
                            x0: line.bbox.x0,
                            y0: line.bbox.y0,
                            x1: line.bbox.x1,
                            y1: line.bbox.y1
                        },
                        words: line.words ? line.words.map(w => w.text) : []
                    });
                }
            }
        }

        return lines;
    }

    /**
     * 단어 데이터 추출
     * @param {Array} blocks - OCR blocks
     * @returns {Array} 단어 배열
     */
    extractWords(blocks) {
        const words = [];

        for (const block of blocks) {
            if (!block.paragraphs) continue;

            for (const para of block.paragraphs) {
                if (!para.lines) continue;

                for (const line of para.lines) {
                    if (!line.words) continue;

                    for (const word of line.words) {
                        // 신뢰도가 너무 낮거나 텍스트가 없는 단어 제외
                        if (word.confidence > CONFIG.OCR.MIN_CONFIDENCE && word.text.trim().length > 0) {
                            words.push({
                                text: word.text,
                                confidence: word.confidence,
                                bbox: {
                                    x0: word.bbox.x0,
                                    y0: word.bbox.y0,
                                    x1: word.bbox.x1,
                                    y1: word.bbox.y1
                                },
                                baseline: word.baseline
                            });
                        }
                    }
                }
            }
        }

        return words;
    }

    /**
     * 메타데이터 생성
     * @param {Array} words - 단어 배열
     * @param {Array} lines - 줄 배열
     * @param {Array} paragraphs - 단락 배열
     * @returns {Object} 메타데이터
     */
    createMetadata(words, lines, paragraphs) {
        return {
            totalWords: words.length,
            totalLines: lines.length,
            totalParagraphs: paragraphs.length,
            averageConfidence: this.calculateAverageConfidence(words),
            languages: this.languages
        };
    }

    /**
     * 평균 신뢰도 계산
     * @param {Array} words - 단어 배열
     * @returns {number} 평균 신뢰도
     */
    calculateAverageConfidence(words) {
        if (words.length === 0) return 0;

        const sum = words.reduce((acc, word) => acc + word.confidence, 0);
        return Math.round(sum / words.length);
    }

    /**
     * 특정 언어만 사용하도록 설정
     * @param {Array<string>} languages - 언어 코드 배열
     */
    async setLanguages(languages) {
        if (JSON.stringify(languages) === JSON.stringify(this.languages)) {
            return; // 이미 같은 언어 설정
        }

        console.log('언어 변경:', this.languages, '->', languages);
        this.languages = languages;

        // Worker가 초기화되어 있으면 재초기화
        if (this.isInitialized) {
            await this.terminate();
            await this.initialize();
        }
    }

    /**
     * 현재 진행률 가져오기
     * @returns {number} 진행률 (0-100)
     */
    getProgress() {
        return this.currentProgress;
    }

    /**
     * Worker 종료
     */
    async terminate() {
        if (this.worker) {
            try {
                console.log('OCR Worker 종료 중...');
                await this.worker.terminate();
                this.worker = null;
                this.isInitialized = false;
                this.isProcessing = false;
                this.currentProgress = 0;
                console.log('OCR Worker 종료 완료');
            } catch (error) {
                console.error('Worker 종료 오류:', error);
            }
        }
    }

    /**
     * 상태 확인
     * @returns {Object} 현재 상태
     */
    getStatus() {
        return {
            isInitialized: this.isInitialized,
            isProcessing: this.isProcessing,
            currentProgress: this.currentProgress,
            languages: this.languages
        };
    }
}
