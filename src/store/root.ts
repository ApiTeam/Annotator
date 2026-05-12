import {AppTabs} from "./appTab.ts";

export class RootStore {
    worker = new AppTabs();
}

export const rootStore = new RootStore();

rootStore.worker.addTab('Doc' , 'doc', true);
rootStore.worker.addTab('Annotation' , 'annotation');
rootStore.worker.addTab('Text' , 'text');
