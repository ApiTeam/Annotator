import { makeAutoObservable } from 'mobx';

export const TASK_STATUSES = {
    IDLE_ALL: 'IDLE_ALL',
    IDLE_DOC: 'IDLE_DOC',
    IDLE_PROMPT: 'IDLE_PROMPT',
    READY: 'READY',
    RUNNING: 'RUNNING',
    DONE: 'DONE',
    FAILED: 'FAILED',
} as const;

export type TaskStatus = keyof typeof TASK_STATUSES;

class TaskStatusStore {
  status: TaskStatus = TASK_STATUSES.IDLE_ALL;

  constructor() {
    makeAutoObservable(this);
  }

  setStatus(newStatus: TaskStatus) {
    this.status = newStatus;
  }

  /**
   * Статус зависит только от количества открытых вкладок, поэтому стор
   * не знает про RootStore и не участвует в циклических импортах.
   */
  calcStatus(lawsCount: number, promptsCount: number) {
    if (lawsCount === 0 && promptsCount === 0) {
      this.status = TASK_STATUSES.IDLE_ALL;
    } else if (promptsCount === 0) {
      this.status = TASK_STATUSES.IDLE_PROMPT;
    } else if (lawsCount === 0) {
      this.status = TASK_STATUSES.IDLE_DOC;
    } else {
      this.status = TASK_STATUSES.READY;
    }
  }

  get isIdleAll() { return this.status === TASK_STATUSES.IDLE_ALL; }
  get isIdleDoc() { return this.status === TASK_STATUSES.IDLE_DOC; }
  get isIdlePrompt() { return this.status === TASK_STATUSES.IDLE_PROMPT; }
  get isReady() { return this.status === TASK_STATUSES.READY; }
  get isRunning() { return this.status === TASK_STATUSES.RUNNING; }
  get isDone() { return this.status === TASK_STATUSES.DONE; }
  get isFailed() { return this.status === TASK_STATUSES.FAILED; }
}

export const taskStatusStore = new TaskStatusStore();
