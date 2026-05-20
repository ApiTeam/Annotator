import {nanoid} from "nanoid";

export class AppDoc {
    fileHandle?: FileSystemFileHandle;
    file?: File;
    text: string = '';
    readonly docId!: string;

    get name() {
        return this.file?.name || 'noname';
    }

    constructor() {
        this.docId = nanoid().toUpperCase();
    }

    setText(value: string) {
        this.text = value;
    }

    async open() {
        try {
            // 1. Открываем системное окно выбора файла
            const [fileHandle] = await window.showOpenFilePicker({
                multiple: false, // Разрешить выбор только одного файла
                types: [{
                    description: 'Текстовые файлы',
                    accept: {'text/plain': ['.txt', '.md']},
                }],
            });

            this.fileHandle = fileHandle;
            // 2. Получаем сам объект File из дескриптора
            this.file = await fileHandle.getFile();
            // 3. Считываем текст
            this.text = await this.file.text();

        } catch (err) {
            // Обрабатываем отмену выбора пользователем или ошибки безопасности
            console.error('Ошибка чтения файла:', err);
        }
    }

    async save() {

        try {
            if (!this.fileHandle) throw new Error();
            const writable = await this.fileHandle.createWritable();

            // Записываем новый текст (он полностью затрет старый)
            await writable.write(this.text || '');

            // Закрываем поток — данные физически сохраняются на диск
            await writable.close();
            console.log("Файл успешно обновлен на компьютере!");
        } catch (err) {
            console.error('Ошибка сохранения или пользователь отменил действие:', err);
        }
    }
}