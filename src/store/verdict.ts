const PASS_VERDICTS = new Set(['ok', 'ок', 'okay', 'okey']);

const stripWrapping = (value: string): string => value
    .replace(/^["'«»()[\]\s]+/, '')
    .replace(/["'«»()[\]\s]+$/, '')
    .replace(/[.!;:,]+$/, '')
    .trim();

/**
 * Приводит ответ валидатора к сравнимому виду: убирает markdown-разметку,
 * кавычки, завершающие знаки препинания, префикс «Вердикт:/Ответ:»
 * и оставляет первую строку в нижнем регистре.
 */
export const normalizeVerdict = (report: string): string => {
    let cleaned = report
        .replace(/[*_`>#]/g, '')
        .trim();

    // Несколько проходов нужны для случаев вроде «OK.» или «**OK**.»
    for (let i = 0; i < 3; i++) {
        cleaned = stripWrapping(cleaned);
    }

    const firstLine = cleaned.split(/\r?\n/, 1)[0]?.trim() ?? '';

    return firstLine
        .replace(/^(вердикт|ответ|результат)\s*[:—–-]\s*/i, '')
        .replace(/[.!;:,]+$/, '')
        .trim()
        .toLowerCase();
};

export const isValidationPassed = (report: string): boolean =>
    PASS_VERDICTS.has(normalizeVerdict(report));
