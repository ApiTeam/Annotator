import {Alert, Button, Card, Spinner} from 'react-bootstrap';
import {observer} from 'mobx-react-lite';
import {Copy, Save} from 'lucide-react';
import {toast} from 'react-hot-toast';
import type {Run} from '../store/run.ts';

const statusBadge = (run: Run) => {
    switch (run.status) {
        case 'running':
            return (
                <span className="badge text-bg-primary d-inline-flex align-items-center gap-2">
                    <Spinner animation="border" size="sm"/>
                    Генерация
                </span>
            );
        case 'done':
            return <span className="badge text-bg-success">Проверена</span>;
        case 'failed':
            return <span className="badge text-bg-warning">Не прошла валидацию</span>;
    }
};

export const AnnotationPanel = observer(({run}: { run: Run }) => {

    const onCopy = async () => {
        try {
            await navigator.clipboard.writeText(run.annotation);
            toast.success('Аннотация скопирована');
        } catch (err) {
            console.error('Не удалось скопировать аннотацию:', err);
            toast.error('Не удалось скопировать аннотацию');
        }
    };

    const onSave = async () => {
        try {
            const handle = await window.showSaveFilePicker({
                suggestedName: run.suggestedFileName,
                types: [{
                    description: 'Текстовые файлы',
                    accept: {'text/plain': ['.txt']},
                }],
            });
            const writable = await handle.createWritable();
            await writable.write(run.annotation);
            await writable.close();
            toast.success('Аннотация сохранена');
        } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
                return;
            }
            console.error('Не удалось сохранить аннотацию:', err);
            toast.error('Не удалось сохранить аннотацию');
        }
    };

    return (
        <Card className="h-100">
            <Card.Header className="d-flex justify-content-between align-items-center gap-2">
                <span className="fw-semibold">Итоговая аннотация</span>
                {statusBadge(run)}
            </Card.Header>
            <Card.Body className="d-flex flex-column">
                {run.annotation ? (
                    <>
                        {run.status === 'failed' && (
                            <Alert variant="warning" className="py-2 small">
                                {run.error || 'Аннотация не прошла валидацию.'}
                            </Alert>
                        )}
                        <div className="app-annotation-text flex-grow-1">{run.annotation}</div>
                        <div className="d-flex flex-wrap gap-2 mt-3">
                            <Button variant="dark" onClick={onCopy} title="Скопировать аннотацию">
                                <Copy size={18}/> Копировать
                            </Button>
                            <Button variant="outline-dark" onClick={onSave} title="Сохранить аннотацию в файл">
                                <Save size={18}/> Сохранить
                            </Button>
                        </div>
                    </>
                ) : run.status === 'failed' ? (
                    <Alert variant="danger" className="mb-0">
                        {run.error || 'Аннотация не сформирована.'}
                    </Alert>
                ) : run.status === 'running' ? (
                    <div className="text-body-secondary d-flex align-items-center gap-2">
                        <Spinner animation="border" size="sm"/>
                        Аннотация появится после завершения генерации…
                    </div>
                ) : (
                    <div className="text-body-secondary">Аннотация не сформирована.</div>
                )}
            </Card.Body>
        </Card>
    );
});
