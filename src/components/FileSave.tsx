import {Button} from "react-bootstrap";
import {SaveIcon} from 'lucide-react';

export const FileSave = (props: { disabled: boolean, onSave: () => void }) => {
    return (
        <div>
            <Button onClick={props.onSave} variant="dark" disabled={props.disabled} title="Сохранить">
                <SaveIcon size={18} />
            </Button>
        </div>
    );
};
