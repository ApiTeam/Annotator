import {useEffect, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import type {Run, RunLogKind} from '../store/run.ts';

const kindStyles: Record<RunLogKind, { label: string; badge: string; text: string }> = {
    status: {label: 'шаг', badge: 'text-bg-secondary', text: ''},
    log: {label: 'лог', badge: 'text-bg-light border', text: ''},
    err: {label: 'ошибка', badge: 'text-bg-danger', text: 'text-danger-emphasis'},
    warn: {label: 'внимание', badge: 'text-bg-warning', text: 'text-warning-emphasis'},
};

const formatTime = (time: Date) =>
    time.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit', second: '2-digit'});

export const RunLog = observer(({run}: { run: Run }) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [run.logs.length, run.runId]);

    return (
        <div ref={containerRef} className="app-run-log">
            {run.logs.length === 0 ? (
                <p className="text-body-secondary mb-0">Журнал пока пуст.</p>
            ) : run.logs.map(entry => {
                const style = kindStyles[entry.kind];
                return (
                    <div key={entry.id} className="app-run-log-entry">
                        <span className="text-body-secondary small text-nowrap">{formatTime(entry.time)}</span>
                        <span className={`badge ${style.badge}`}>{style.label}</span>
                        <span className={`app-run-log-text ${style.text}`}>{entry.text}</span>
                    </div>
                );
            })}
        </div>
    );
});
