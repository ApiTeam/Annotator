export class AppDoc {
    fileHandle?: FileSystemFileHandle;
    file?: File;
    text?: string;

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

    async save(text: string) {

        try {
            if (!this.fileHandle) throw new Error();
            const writable = await this.fileHandle.createWritable();

            // Записываем новый текст (он полностью затрет старый)
            await writable.write(text);

            // Закрываем поток — данные физически сохраняются на диск
            await writable.close();
            this.text = text;
            console.log("Файл успешно обновлен на компьютере!");
        } catch (err) {
            console.error('Ошибка сохранения или пользователь отменил действие:', err);
        }
    }
}