import {Button} from "react-bootstrap";
import {UploadCloud} from 'lucide-react';

export const FileSave = (props: {disabled: boolean, onSave: () => void  }) => {
    return (
        <div>
            <Button onClick={props.onSave} variant="dark" disabled={props.disabled}><UploadCloud/></Button>
        </div>
    )
};