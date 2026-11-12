import {nanoid} from "nanoid";
import {action, computed, makeObservable, observable} from "mobx";
import { toast } from 'react-hot-toast';

export type AppDocOptions = {
    acceptText: `.${string}` | `.${string}`[];
    pathDir?: string;
    /** Имя документа, созданного без файла (например, вставка текста). */
    name?: string;
    /** true — вкладка открывается в режиме редактирования. */
    editable?: boolean;
};

export class AppDoc {
    fileHandle?: FileSystemFileHandle;
    file?: File;
    text: string = '';
    readonly docId!: string;
    readonly editable: boolean;

    get name() {
        return this.file?.name
            || this.options.name
            || `документ_${new Date().toISOString().replace(/[:.]/g, '-')}.txt`;
    }

    get type() {
        const items = this.name.split('.');
        const type = items[items.length - 1] || 'none';
        switch (type) {
            case 'txt':
                return 'document';
            case 'md':
                return 'prompt'
            default:
                return 'none';
        }
    }

    constructor(private options: AppDocOptions) {
        this.docId = nanoid().toUpperCase();
        this.editable = options.editable ?? false;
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
                    description: 'Документы Annotator',
                    accept: {'text/x-app-doc': this.options.acceptText},
                }],
            });

            this.fileHandle = fileHandle;
            // 2. Получаем сам объект File из дескриптора
            this.file = await fileHandle.getFile();
            // 3. Считываем текст как есть
            this.setText(await this.file.text());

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
            toast.success('Файл успешно обновлен на компьютере!');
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
            toast.success('Файл успешно сохранен!');
        } catch (err) {
            console.error('Ошибка сохранения или пользователь отменил действие:', err);
        }
    }
}