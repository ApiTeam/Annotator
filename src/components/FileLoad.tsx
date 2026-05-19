import {Button} from "react-bootstrap";
import {rootStore} from "../store/root.ts";
import {DownloadCloud} from 'lucide-react';
import {hashCode} from "../utils.ts";

export const FileLoad = () => {
    const onChange = (event: any) => {
        const file = event.target.files[0];

        if (file) {
            const reader = new FileReader();
            reader.onload = (e: ProgressEvent<FileReader>) => {
                const text = (e.target?.result as string || '').split(/\$\$\d{1,3} .*?\n/).filter(t => !!t);
                const [annotation, name, txt] = text;
                rootStore.worker.addTab(file.name, hashCode(name), `${name}\n${txt}`, true);
                rootStore.worker.addTab('Annotation', hashCode(annotation), annotation);
            };

            reader.readAsText(file);
        }
    }
    const onLoad = () => {
        const el = document.querySelector('#file-load') as HTMLInputElement | null;
        if (el) el.click();
    }
    return (
        <div>
            <input type="file" id="file-load" style={{display: "none"}} accept=".txt" onChange={onChange}/>
            <Button onClick={onLoad} variant="dark"><DownloadCloud/></Button>
        </div>
    )
}