import MDEditor, {type PreviewType} from '@uiw/react-md-editor';
import {useState} from "react";

export const EditMarkdown = (props: { content?: string, preview?: PreviewType }) => {
    const [value, setValue] = useState(props.content);
    return (
        <MDEditor
            value={value}
            onChange={setValue}
            height="unset"
            style={{position: 'absolute', bottom: 0, left: 0, right: 0, top: 0}}
            preview={props.preview || "preview"}
        />
    );
}

