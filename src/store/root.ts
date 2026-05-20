import {AppTabs} from "./appTab.ts";
import {AppDoc} from "./document.ts";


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
        const doc = new AppDoc();
        doc.text = text;
        rootStore.worker.addTab(doc, true);
    })

// fetch('/prompts/validation.md', {
//     method: 'GET',
//     headers: {
//         'Content-Type': 'text/markdown; charset=utf-8'
//     }
// })
//     .then(response => response.text())
//     .then(text => {
//         rootStore.worker.addTab('Validation prompt', 'validation', text);
//     })