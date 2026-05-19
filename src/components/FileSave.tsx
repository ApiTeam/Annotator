import {Button} from "react-bootstrap";
import {UploadCloud} from 'lucide-react';

export const FileSave = (props: { onSave: () => void  }) => {
    return (
        <div>
            <Button onClick={props.onSave} variant="dark"><UploadCloud/></Button>
        </div>
    )
}