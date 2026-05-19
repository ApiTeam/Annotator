import {AppTabs} from "./appTab.ts";


export class RootStore {
    worker = new AppTabs();
}

export const rootStore = new RootStore();

//rootStore.worker.addTab('Annotation', 'annotation', annotation);
// rootStore.worker.addTab('Annotation' , 'annotation');
// rootStore.worker.addTab('Text' , 'text');

fetch('/prompts/annotation.md', {
    method: 'GET',
    headers: {
        'Content-Type': 'text/markdown; charset=utf-8'
    }
})
    .then(response => response.text())
    .then(text => {
        rootStore.worker.addTab('Annotation prompt', 'annotation', text);
        console.log(text);
    })

fetch('/prompts/validation.md', {
    method: 'GET',
    headers: {
        'Content-Type': 'text/markdown; charset=utf-8'
    }
})
    .then(response => response.text())
    .then(text => {
        rootStore.worker.addTab('Validation prompt', 'validation', text);
        console.log(text);
    })