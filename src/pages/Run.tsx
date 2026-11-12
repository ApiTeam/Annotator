import {Alert, Badge, Button, Card, Col, Form, Row, Spinner} from 'react-bootstrap';
import {observer} from 'mobx-react-lite';
import {Square} from 'lucide-react';
import {rootStore} from '../store/root.ts';
import {formatDocumentSize} from '../store/documentSize.ts';
import {RunLog} from '../components/RunLog.tsx';
import {AnnotationPanel} from '../components/AnnotationPanel.tsx';

const statusMeta = {
    running: {text: 'Выполняется', bg: 'primary'},
    done: {text: 'Готово', bg: 'success'},
    failed: {text: 'Ошибка', bg: 'warning'},
} as const;

const formatDateTime = (date: Date) =>
    date.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const formatTime = (date: Date) =>
    date.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});

export const RunPage = observer(() => {
    const runs = rootStore.runs.items;
    const run = rootStore.runs.active;

    return (
        <div className="app-scroll-page">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <h1 className="h4 mb-0 me-2">Результат</h1>
                {runs.length > 1 && run && (
                    <Form.Select
                        aria-label="Выбор прогона"
                        value={run.runId}
                        onChange={event => rootStore.runs.setActive(event.target.value)}
                        style={{maxWidth: '28rem'}}
                    >
                        {runs.map(item => (
                            <option key={item.runId} value={item.runId}>
                                {item.docName} — {formatTime(item.startedAt)}
                            </option>
                        ))}
                    </Form.Select>
                )}
            </div>

            {!run ? (
                <Alert variant="secondary">
                    Пока нет ни одного прогона. Загрузите документ в разделе «Документы»,
                    инструкцию в разделе «Инструкции» и нажмите ✨ «Начать обработку».
                </Alert>
            ) : (
                <>
                    <Card className="mb-3">
                        <Card.Body className="d-flex flex-wrap align-items-center gap-4">
                            <div>
                                <div className="text-body-secondary small text-uppercase">Документ</div>
                                <div className="fw-semibold app-run-name">{run.docName}</div>
                                <div className="text-body-secondary small">
                                    {formatDocumentSize(run.documentSize)}
                                </div>
                            </div>
                            <div>
                                <div className="text-body-secondary small text-uppercase">Инструкция</div>
                                <div className="app-run-name">{run.promptName}</div>
                            </div>
                            <div>
                                <div className="text-body-secondary small text-uppercase">Начало</div>
                                <div>{formatDateTime(run.startedAt)}</div>
                            </div>
                            <div className="ms-auto d-flex align-items-center gap-3">
                                {run.status === 'running' && (
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        className="d-inline-flex align-items-center gap-2"
                                        onClick={() => run.abort()}
                                        title="Остановить прогон"
                                    >
                                        <Square size={16} fill="currentColor"/> Остановить
                                    </Button>
                                )}
                                {run.finishedAt && (
                                    <span className="text-body-secondary small">
                                        {(run.durationMs / 1000).toFixed(1)} с
                                    </span>
                                )}
                                <Badge bg={statusMeta[run.status].bg}
                                       className="d-inline-flex align-items-center gap-2">
                                    {run.status === 'running' && <Spinner animation="border" size="sm"/>}
                                    {statusMeta[run.status].text}
                                </Badge>
                            </div>
                        </Card.Body>
                    </Card>

                    <Row className="g-3">
                        <Col xl={7}>
                            <Card className="h-100">
                                <Card.Header className="fw-semibold">Журнал выполнения</Card.Header>
                                <Card.Body className="p-0">
                                    <RunLog run={run}/>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col xl={5}>
                            <AnnotationPanel run={run}/>
                        </Col>
                    </Row>
                </>
            )}
        </div>
    );
});
