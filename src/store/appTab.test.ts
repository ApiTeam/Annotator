import {describe, expect, it, vi} from 'vitest';
import {AppDoc} from './document.ts';
import {AppTabs} from './appTab.ts';

const makeDoc = (name: string) => {
    const doc = new AppDoc({acceptText: '.txt'});
    doc.setFile(new File([''], name));
    return doc;
};

const makeTabs = () => {
    const onDocsChanged = vi.fn();
    return {tabs: new AppTabs(onDocsChanged), onDocsChanged};
};

describe('AppTabs', () => {
    it('addTab добавляет вкладку и активирует её по флагу', () => {
        const {tabs, onDocsChanged} = makeTabs();
        const first = makeDoc('first.txt');
        const second = makeDoc('second.txt');

        tabs.addTab(first);
        tabs.addTab(second, true);

        expect(tabs.docs).toEqual([first, second]);
        expect(tabs.activeTab).toBe(second);
        expect(onDocsChanged).toHaveBeenCalledTimes(2);
    });

    it('setActiveTab переключает активную вкладку по docId', () => {
        const {tabs} = makeTabs();
        const first = makeDoc('first.txt');
        const second = makeDoc('second.txt');
        tabs.addTab(first, true);
        tabs.addTab(second);

        tabs.setActiveTab(second.docId);

        expect(tabs.activeTab).toBe(second);
    });

    it('setActiveTab игнорирует неизвестный docId', () => {
        const {tabs} = makeTabs();
        const first = makeDoc('first.txt');
        tabs.addTab(first, true);

        tabs.setActiveTab('unknown');

        expect(tabs.activeTab).toBe(first);
    });

    it('removeTab неактивной вкладки сохраняет активную', () => {
        const {tabs} = makeTabs();
        const first = makeDoc('first.txt');
        const second = makeDoc('second.txt');
        tabs.addTab(first, true);
        tabs.addTab(second);

        tabs.removeTab(second.docId);

        expect(tabs.docs).toEqual([first]);
        expect(tabs.activeTab).toBe(first);
    });

    it('removeTab активной вкладки активирует следующую', () => {
        const {tabs} = makeTabs();
        const first = makeDoc('first.txt');
        const second = makeDoc('second.txt');
        const third = makeDoc('third.txt');
        tabs.addTab(first, true);
        tabs.addTab(second);
        tabs.addTab(third);

        tabs.removeTab(first.docId);

        expect(tabs.docs).toEqual([second, third]);
        expect(tabs.activeTab).toBe(second);
    });

    it('removeTab последней активной вкладки активирует предыдущую', () => {
        const {tabs} = makeTabs();
        const first = makeDoc('first.txt');
        const second = makeDoc('second.txt');
        tabs.addTab(first);
        tabs.addTab(second, true);

        tabs.removeTab(second.docId);

        expect(tabs.docs).toEqual([first]);
        expect(tabs.activeTab).toBe(first);
    });

    it('removeTab единственной вкладки оставляет список пустым без активной', () => {
        const {tabs} = makeTabs();
        const only = makeDoc('only.txt');
        tabs.addTab(only, true);

        tabs.removeTab(only.docId);

        expect(tabs.docs).toEqual([]);
        expect(tabs.activeTab).toBeUndefined();
    });

    it('removeTab неизвестного docId ничего не меняет', () => {
        const {tabs, onDocsChanged} = makeTabs();
        const first = makeDoc('first.txt');
        tabs.addTab(first, true);
        onDocsChanged.mockClear();

        tabs.removeTab('unknown');

        expect(tabs.docs).toEqual([first]);
        expect(tabs.activeTab).toBe(first);
        expect(onDocsChanged).not.toHaveBeenCalled();
    });
});
