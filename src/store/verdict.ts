const PASS_VERDICTS = new Set(['ok', 'ок', 'okay', 'okey']);

const stripWrapping = (value: string): string => value
    .replace(/^["'«»()[\]\s]+/, '')
    .replace(/["'«»()[\]\s]+$/, '')
    .replace(/[.!;:,]+$/, '')
    .trim();

/** Приводит одну строку ответа к сравнимому виду. */
const normalizeLine = (line: string): string => {
    let cleaned = line
        .replace(/[*_`>#]/g, '')
        .trim();

    // Несколько проходов нужны для случаев вроде «OK.» или «**OK**.»
    for (let i = 0; i < 3; i++) {
        cleaned = stripWrapping(cleaned);
    }

    return cleaned
        .replace(/^(вердикт|ответ|результат)\s*[:—–-]\s*/i, '')
        .replace(/[.!;:,]+$/, '')
        .trim()
        .toLowerCase();
};

const verdictLines = (report: string): string[] =>
    report
        .split(/\r?\n/)
        .map(normalizeLine)
        .filter(Boolean);

/**
 * Возвращает нормализованную первую строку ответа.
 * Для проверки вердикта используйте isValidationPassed().
 */
export const normalizeVerdict = (report: string): string =>
    verdictLines(report)[0] ?? '';

/**
 * Валидатор может ответить как просто «OK», так и подробным перечислением
 * критериев с «да» и завершающим «OK». Поэтому явный вердикт ищем в первой
 * и последней непустых строках: отчёт с нарушениями не должен проходить
 * только из-за «OK» в отдельном пункте списка.
 */
export const isValidationPassed = (report: string): boolean => {
    const lines = verdictLines(report);
    if (lines.length === 0) {
        return false;
    }
    return PASS_VERDICTS.has(lines[0]) || PASS_VERDICTS.has(lines[lines.length - 1]);
};
