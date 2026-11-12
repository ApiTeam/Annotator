export const PROMPT_HEADINGS = {
    annotation: 'Промпт аннотации',
    validation: 'Промпт валидации',
} as const;

export type PromptSections = {
    annotation: string;
    validation: string;
};

type SectionKey = keyof PromptSections;

const normalizeHeading = (line: string): string => line
    .trim()
    .replace(/^#{1,6}\s*/, '')
    .replace(/^\*\*(.*)\*\*$/, '$1')
    .replace(/^__(.*)__$/, '$1')
    .replace(/^\d+[.)]\s+/, '')
    .trim()
    .replace(/[:\s#]+$/, '')
    .toLowerCase();

const headingKey = (line: string): SectionKey | undefined => {
    const heading = normalizeHeading(line);
    if (heading === PROMPT_HEADINGS.annotation.toLowerCase()) {
        return 'annotation';
    }
    if (heading === PROMPT_HEADINGS.validation.toLowerCase()) {
        return 'validation';
    }
    return undefined;
};

/**
 * Делит файл инструкции на два раздела по заголовкам
 * «Промпт аннотации» и «Промпт валидации».
 *
 * Заголовок может быть markdown-заголовком (`## ...`), жирным текстом
 * (`**...**`) или отдельной строкой; регистр и завершающее двоеточие
 * не важны. Всё, что стоит до первого заголовка, игнорируется.
 * Старый формат с маркерами `$$NNN` не поддерживается.
 */
export function parsePrompt(text: string): PromptSections {
    const buffers: Record<SectionKey, string[]> = {
        annotation: [],
        validation: [],
    };
    let current: SectionKey | undefined;

    for (const line of text.split(/\r?\n/)) {
        const key = headingKey(line);
        if (key) {
            current = key;
            continue;
        }
        if (current) {
            buffers[current].push(line);
        }
    }

    return {
        annotation: buffers.annotation.join('\n').trim(),
        validation: buffers.validation.join('\n').trim(),
    };
}
