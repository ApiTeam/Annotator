import {Button} from "react-bootstrap";
import {FolderOpenIcon} from 'lucide-react';
import {AppDoc, type AppDocOptions} from "../store/document.ts";

export const FileLoad = (props: { options: AppDocOptions, onLoad: (doc: AppDoc) => void }) => {

    const onLoad = async () => {
        const doc = new AppDoc(props.options);
        await doc.open();
        // open() проглатывает отмену выбора файла — не создаём пустую вкладку.
        if (doc.file) {
            props.onLoad(doc);
        }
    };

    return (
        <div>
            <Button onClick={onLoad} variant="dark" title="Загрузить">
                <FolderOpenIcon size={18} />
            </Button>
        </div>
    );
};
