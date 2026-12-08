import type {ReactNode} from 'react';
import { observer } from 'mobx-react-lite';
import { taskStatusStore, TASK_STATUSES, type TaskStatus } from '../store/taskStatus';
import { Clock, PlayCircle, Loader2, CircleCheckBig, CircleAlert } from 'lucide-react';

const ICON_SIZE = 18;

interface StatusDetails {
  icon: ReactNode;
  text: string;
}

const statusConfig: Record<TaskStatus, StatusDetails> = {
  [TASK_STATUSES.IDLE_ALL]: {
    icon: <Clock size={ICON_SIZE} className="text-secondary" />,
    text: 'Ожидание документа и инструкций',
  },
  [TASK_STATUSES.IDLE_DOC]: {
    icon: <Clock size={ICON_SIZE} className="text-secondary" />,
    text: 'Ожидание документа',
  },
  [TASK_STATUSES.IDLE_PROMPT]: {
    icon: <Clock size={ICON_SIZE} className="text-secondary" />,
    text: 'Ожидание инструкций',
  },
  [TASK_STATUSES.READY]: {
    icon: <PlayCircle size={ICON_SIZE} className="text-success" />,
    text: 'Готов к выполнению',
  },
  [TASK_STATUSES.RUNNING]: {
    icon: <Loader2 size={ICON_SIZE} className="text-primary animate-spin-custom" />,
    text: 'Выполняется',
  },
  [TASK_STATUSES.DONE]: {
    icon: <CircleCheckBig size={ICON_SIZE} className="text-success" />,
    text: 'Готово',
  },
  [TASK_STATUSES.FAILED]: {
    icon: <CircleAlert size={ICON_SIZE} className="text-danger" />,
    text: 'Ошибка выполнения',
  },
};

export const StatusIndicator = observer(() => {
  const current = statusConfig[taskStatusStore.status];

  return (
    <span
      className="d-inline-flex align-items-center gap-2 rounded-pill bg-light px-3 py-1"
      title={current.text}
    >
      {current.icon}
      <span className="small fw-semibold text-dark">{current.text}</span>
    </span>
  );
});
