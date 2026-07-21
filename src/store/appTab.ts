import {action, computed, makeObservable, observable} from "mobx";
import type {AppDoc} from "./document.ts";

export class AppTabs {
    activeTab?: AppDoc;
    docs: AppDoc[] = [];


    get isValidDocs() {
        return this.docs.some(d => d.type === 'veda') && this.docs.find(d => d.type === 'prompt');
    }

    constructor() {
        makeObservable(this, {
            activeTab: observable,
            docs: observable,
            setActiveTab: action,
            removeTab: action,
            addTab: action,
            isValidDocs: computed
        })
    }


    setActiveTab(eventKey: string) {
        const tab = this.docs.find(tab => tab.docId === eventKey);
        if (tab)
            this.activeTab = tab;
    }

    removeTab(eventKey: string) {
        this.docs = this.docs.filter(tab => tab.docId !== eventKey);
        if (eventKey === this.activeTab?.docId) {
            this.activeTab = this.docs[0];
        }
    }

    addTab(doc: AppDoc, active = false) {
        this.docs.push(doc);
        if (active)
            this.activeTab = doc;
    }
}