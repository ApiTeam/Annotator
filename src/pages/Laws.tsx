import {Tab, Tabs} from "react-bootstrap";
import {observer} from "mobx-react-lite";
import {rootStore} from "../store/root.ts";
import {EditMarkdown, EditMode} from "../components/EditMarkdown.tsx";
import {ButtonTabRemove} from "../components/TabButtons.tsx";

export const Laws = observer(() => {

    const onSelect = (key: string | null) => {
        if (key) {
            rootStore.laws.setActiveTab(key);
        }
    };

    return (
        <Tabs
            activeKey={rootStore.laws.activeTab?.docId}
            transition={false}
            id="laws-tabs"
            className="mb-3"
            onSelect={onSelect}
        >
            {rootStore.laws.docs.map(worker => {
                const activeTab = rootStore.laws.activeTab;
                return (
                    <Tab eventKey={worker.docId} key={worker.docId} title={
                        <div title={worker.name}>
                            <div className="app-single-line">{worker === activeTab ?
                                <strong>{worker.name}</strong> : worker.name}
                            </div>
                            <ButtonTabRemove doc={worker}/>
                        </div>
                    }>
                        <EditMarkdown
                            doc={worker}
                            mode={worker.editable ? EditMode.EDIT : EditMode.VIEW}
                            initialPreview={worker.editable ? 'edit' : 'preview'}
                        />
                    </Tab>
                );
            })}
        </Tabs>
    );
});
