import {Button} from "react-bootstrap";
import {DownloadCloud} from 'lucide-react';
import {AppDoc} from "../store/document.ts";

export const FileLoad = (props: { onLoad: (doc: AppDoc) => void  }) => {

    const onLoad = async () => {
        const doc = new AppDoc();
        await doc.open();
        props.onLoad(doc)
    }
    return (
        <div>
            <Button onClick={onLoad} variant="dark"><DownloadCloud/></Button>
        </div>
    )
}