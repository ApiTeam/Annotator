import type {AppDoc} from "../store/document.ts";
import {rootStore} from "../store/root.ts";
import {CircleX} from "lucide-react";

export const ButtonTabRemove = (props: { doc: AppDoc }) => {

    const onRemove = (doc: AppDoc) => {
        switch (doc.type) {
            case 'document':
                rootStore.laws.removeTab(doc.docId);
                break;
            case 'prompt':
                rootStore.prompts.removeTab(doc.docId);
                break;
        }
    };

    return (
        <div
            className="app-tab-close-icon mx-1"
            title="Закрыть вкладку"
            onClick={() => onRemove(props.doc)}
        >
            <CircleX size={18} className="btn-secondary"/>
        </div>
    );
};
