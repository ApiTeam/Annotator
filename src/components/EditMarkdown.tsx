import MDEditor from '@uiw/react-md-editor';
import type {AppDoc} from "../store/document.ts";
import {observer} from "mobx-react-lite";


export enum EditMode {
    EDIT,
    VIEW
}

export const EditMarkdown = observer((props: {
    doc: AppDoc;
    mode?: EditMode;
    /** Режим, с которым редактор открывается в первый раз. */
    initialPreview?: 'edit' | 'preview';
}) => {

    const {doc, mode = EditMode.EDIT, initialPreview = 'preview'} = props;

    const onChange = (txt: string | undefined) => {
        doc.setText(txt || '');
    };

    return (
        <MDEditor
            value={doc.text}
            onChange={(value) => onChange(value)}
            height="unset"
            style={{position: 'absolute', bottom: 0, left: 0, right: 0, top: 0, whiteSpace: 'pre-wrap'}}
            preview={initialPreview}
            autoFocus={initialPreview === 'edit'}
            // Скрывает верхнее меню (панель инструментов)
            hideToolbar={EditMode.VIEW === mode}
            // Скрывает нижнюю панель изменения размера
            visibleDragbar={EditMode.VIEW === mode}
        />
    );
});
