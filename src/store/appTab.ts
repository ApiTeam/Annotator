import {action, makeObservable, observable} from "mobx";
import type {AppDoc} from "./document.ts";

export class AppTabs {
    activeTab?: AppDoc;
    tabs: AppDoc[] = [];

    constructor() {
        makeObservable(this, {
            activeTab: observable,
            tabs: observable,
            setActiveTab: action,
            removeTab: action,
            addTab: action,
        })
    }

    setActiveTab(eventKey: string) {
        const tab = this.tabs.find(tab => tab.docId === eventKey);
        if (tab)
            this.activeTab = tab;
    }

    removeTab(eventKey: string) {
        this.tabs = this.tabs.filter(tab => tab.docId !== eventKey);
        if (eventKey === this.activeTab?.docId) {
            this.activeTab = this.tabs[0];
        }
    }

    addTab(doc: AppDoc,  active = false) {
        this.tabs.push(doc);
        if (active)
            this.activeTab = doc;
    }
}