import {AppTabs} from "./appTab.ts";

export class RootStore {
    laws = new AppTabs();
    prompts = new AppTabs();
}

export const rootStore = new RootStore();