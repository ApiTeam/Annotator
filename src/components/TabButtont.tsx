import type {AppDoc} from "../store/document.ts";
import {rootStore} from "../store/root.ts";
import {CircleX, SquareArrowOutUpRight} from "lucide-react";

export const ButtonTabRemove = (props: { doc: AppDoc }) => {

    const onRemove = (key: string) => {
        rootStore.laws.removeTab(key);
    }


    return (
        <div
            className="app-tab-close-icon mx-1"
            title={"Закрыть вкладку"}
            onClick={() => onRemove(props.doc.docId)}
        >
            <CircleX size={18} className="btn-secondary"/>
        </div>
    )
}

export const ButtonOpenWindow = (props: { doc: AppDoc }) => {

    const {docId, name, text} = props.doc;

    const onOpenWindow = (doc: AppDoc) => {
        console.log(doc);
        window.sessionStorage.setItem(`doc-${docId}`, JSON.stringify({docId, name, text}));
        window.open(`worker-space.html?doc=${docId}`, '_blank');
    }
    return (
        <div
            className="app-tab-close-icon mx-2"
            title={"Открыть в новом окне"}
            onClick={() => onOpenWindow(props.doc)}
        >
            <SquareArrowOutUpRight size={18} className="btn-secondary"/>
        </div>
    )
}