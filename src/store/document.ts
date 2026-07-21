import {nanoid} from "nanoid";
import {action, computed, makeObservable, observable} from "mobx";

export type AppDocOptions = {
    acceptText: `.${string}` | `.${string}`[];
    pathDir?: string;
};

export class AppDoc {
    fileHandle?: FileSystemFileHandle;
    file?: File;
    text: string = '';
    readonly docId!: string;

    get name() {
        return this.file?.name || `logger_${new Date().toISOString()}.txt`;
    }

    get type() {
        const items = this.name.split('.');
        const type = items[items.length - 1] || 'none';
        switch (type) {
            case 'txt':
                return 'veda';
            case 'md':
                return 'prompt'
            default:
                return 'none';
        }
    }

    constructor(private options: AppDocOptions) {
        this.docId = nanoid().toUpperCase();
        makeObservable(this, {
            file: observable,
            text: observable,
            name: computed,
            setFile: action,
            setText: action
        })
    }

    async open() {
        try {
            // 1. Открываем системное окно выбора файла
            const [fileHandle] = await window.showOpenFilePicker({
                multiple: false, // Разрешить выбор только одного файла
                types: [{
                    description: 'Документы veda',
                    accept: {'text/x-app-doc': this.options.acceptText},
                }],
            });

            this.fileHandle = fileHandle;
            // 2. Получаем сам объект File из дескриптора
            this.file = await fileHandle.getFile();
            // 3. Считываем текст
            let text = await this.file.text();
            text = text.replace(/\$\$\d{1,3} .*\n?/gi, (match) => `${match.trim()}\r\n\r\n`);
            this.setText(text);

        } catch (err) {
            // Обрабатываем отмену выбора пользователем или ошибки безопасности
            console.error('Ошибка чтения файла:', err);
        }
    }

    setFile(file: File) {
        this.file = file
    }

    setText(text: string) {
        this.text = text
    }

    async save() {
        try {
            if (!this.fileHandle) {
                this.fileHandle = await window.showSaveFilePicker({
                    suggestedName: this.name,
                    types: [{
                        description: 'Текстовые файлы',
                        accept: {'text/plain': this.options.acceptText},
                    }],
                });
                this.file = await this.fileHandle.getFile();
            }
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

    async saveAs() {
        try {
            // 1. Открываем диалоговое окно сохранения
            const handle = await window.showSaveFilePicker({
                suggestedName: this.name,
                types: [{
                    description: 'Текстовые файлы',
                    accept: {'text/plain': this.options.acceptText},
                }],
            });

            // 2. Создаем поток для записи
            const writable = await handle.createWritable();

            // 3. Записываем данные и закрываем файл
            await writable.write(this.text);
            await writable.close();

            console.log('Файл успешно сохранен!');
        } catch (err) {
            console.error('Ошибка сохранения или пользователь отменил действие:', err);
        }
    }

    parser(): string[] {
        return this.text.split(/\$\$\d{1,3} .*\n?/im).filter(t => !!t).map(t => t.trim());
    }
}