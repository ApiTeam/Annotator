export const hashCode = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0; // Convert to 32bit integer
    }
    return hash.toString(16).toUpperCase();
}

export async function saveFile(textContent: string) {
    try {
        // 1. Открываем диалоговое окно сохранения
        const handle = await window.showSaveFilePicker({
            suggestedName: 'document.txt',
            types: [{
                description: 'Текстовые файлы',
                accept: {'text/plain': ['.txt']},
            }],
        });

        // 2. Создаем поток для записи
        const writable = await handle.createWritable();

        // 3. Записываем данные и закрываем файл
        await writable.write(textContent);
        await writable.close();

        console.log('Файл успешно сохранен!');
    } catch (err) {
        console.error('Ошибка сохранения или пользователь отменил действие:', err);
    }
}

export async function readTextFile(): Promise<string | null> {
    try {
        // 1. Открываем системное окно выбора файла
        const [fileHandle] = await window.showOpenFilePicker({
            multiple: false, // Разрешить выбор только одного файла
            types: [{
                description: 'Текстовые файлы',
                accept: { 'text/plain': ['.txt', '.md', '.json'] },
            }],
        });

        // 2. Получаем сам объект File из дескриптора
        const file = await fileHandle.getFile();
        // 3. Считываем текст
        const text = await file.text();
        return text;

    } catch (err) {
        // Обрабатываем отмену выбора пользователем или ошибки безопасности
        console.error('Ошибка чтения файла:', err);
        return null;
    }
/*
Главный плюс этого подхода
Дескриптор файла (fileHandle), который вы получаете при чтении, можно сохранить в памяти приложения. Если пользователь
затем отредактирует этот текст на сайте, вы сможете перезаписать этот же файл на компьютере без
повторного вызова окна «Сохранить как...» — через метод fileHandle.createWritable().
Вам требуется просто прочитать текст для отображения на экране, или вы планируете сохранять изменения обратно в этот же файл?
*/
}