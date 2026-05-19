import {Button} from "react-bootstrap";
import {DownloadCloud} from 'lucide-react';
import {AppDoc} from "../store/document.ts";

export const FileLoad = (props: { onLoad: (text: string, file: any) => void  }) => {

    const onLoad = async () => {
        const doc = new AppDoc();
        await doc.open();
        if(doc.text)
        props.onLoad(doc.text, doc.file)
    }
    return (
        <div>
            <Button onClick={onLoad} variant="dark"><DownloadCloud/></Button>
        </div>
    )
}