import MDEditor, {type PreviewType} from '@uiw/react-md-editor';
import {useState} from "react";
import type {AppDoc} from "../store/document.ts";

export const EditMarkdown = (props: { doc: AppDoc, preview?: PreviewType }) => {
    const [value, setValue] = useState(props.doc.text);

    const onChange = (txt: string | undefined) => {
        setValue(txt || '');
        props.doc.setText(txt || '');
    }

    return (
        <MDEditor
            value={value}
            onChange={(value) => onChange(value)}
            height="unset"
            style={{position: 'absolute', bottom: 0, left: 0, right: 0, top: 0}}
            preview={props.preview || "preview"}
        />
    );
}

