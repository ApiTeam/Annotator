export const CHARS_PER_TOKEN = 3;

export type DocumentSize = {
    characters: number;
    tokens: number;
};

/** Грубая оценка размера: для русского текста ~3 символа на токен. */
export const measureDocument = (text: string): DocumentSize => {
    const characters = text.trim().length;
    return {
        characters,
        tokens: Math.ceil(characters / CHARS_PER_TOKEN),
    };
};

export const exceedsDocumentLimit = (size: DocumentSize, maxCharacters: number): boolean =>
    size.characters > maxCharacters;

export const formatDocumentSize = (size: DocumentSize): string =>
    `${size.characters.toLocaleString('ru-RU')} символов (~${size.tokens.toLocaleString('ru-RU')} токенов)`;
