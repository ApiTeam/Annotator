import {action, makeObservable, observable} from "mobx";
import type {AppDoc} from "./document.ts";

/**
 * Набор вкладок одного раздела («Документы» или «Инструкции»).
 * Колбэк onDocsChanged сообщает RootStore, что состав вкладок изменился
 * и глобальный статус задачи нужно пересчитать.
 */
export class AppTabs {
    activeTab?: AppDoc;
    docs: AppDoc[] = [];

    constructor(private readonly onDocsChanged: () => void) {
        makeObservable(this, {
            activeTab: observable,
            docs: observable,
            setActiveTab: action,
            removeTab: action,
            addTab: action,
        });
    }

    setActiveTab(docId: string) {
        const tab = this.docs.find(tab => tab.docId === docId);
        if (tab) {
            this.activeTab = tab;
        }
    }

    removeTab(docId: string) {
        const index = this.docs.findIndex(tab => tab.docId === docId);
        if (index === -1) {
            return;
        }

        const wasActive = this.activeTab?.docId === docId;
        this.docs = [...this.docs.slice(0, index), ...this.docs.slice(index + 1)];

        if (wasActive) {
            // Соседняя вкладка справа, а если её нет — слева. docs[index - 1]
            // при index === 0 даёт undefined, то есть «активных вкладок нет».
            this.activeTab = this.docs[index] ?? this.docs[index - 1];
        }

        this.onDocsChanged();
    }

    addTab(doc: AppDoc, active = false) {
        this.docs.push(doc);
        if (active) {
            this.activeTab = doc;
        }
        this.onDocsChanged();
    }
}
