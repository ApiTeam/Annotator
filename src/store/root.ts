import {AppTabs} from "./appTab.ts";
import {RunsStore} from "./run.ts";
import {taskStatusStore} from "./taskStatus.ts";

export class RootStore {
    laws = new AppTabs(() => this.recalcStatus());
    prompts = new AppTabs(() => this.recalcStatus());
    runs = new RunsStore();

    recalcStatus() {
        taskStatusStore.calcStatus(this.laws.docs.length, this.prompts.docs.length);
    }
}

export const rootStore = new RootStore();
