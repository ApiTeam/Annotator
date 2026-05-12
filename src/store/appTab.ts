import {action, makeObservable, observable} from "mobx";

export class AppTab {
    constructor(public title: string, public eventKey: string) {
    }
}

export class AppTabs {
    activeTab?: AppTab;
    tabs: AppTab[] = [];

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
        const tab = this.tabs.find(tab => tab.eventKey === eventKey);
        if (tab)
            this.activeTab = tab;
    }

    removeTab(eventKey: string) {
        this.tabs = this.tabs.filter(tab => tab.eventKey !== eventKey);
        if (eventKey === this.activeTab?.eventKey) {
            this.activeTab = this.tabs[0];
        }
    }

    addTab(title: string, eventKey: string, active = false) {
        const worker = new AppTab(title, eventKey);
        this.tabs.push(worker);
        if (active)
            this.activeTab = worker;
    }
}