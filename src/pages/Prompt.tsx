import {Tab, Tabs} from "react-bootstrap";
import {observer} from "mobx-react-lite";
import {rootStore} from "../store/root.ts";
import {EditMarkdown, EditMode} from "../components/EditMarkdown.tsx";
import {ButtonTabRemove} from "../components/TabButtons.tsx";

export const Prompt = observer(() => {

    const onSelect = (key: string | null) => {
        if (key) {
            rootStore.prompts.setActiveTab(key);
        }
    };

    return (
        <Tabs
            activeKey={rootStore.prompts.activeTab?.docId}
            transition={false}
            id="prompts-tabs"
            className="mb-3"
            onSelect={onSelect}
        >
            {rootStore.prompts.docs.map(items => {
                const activeTab = rootStore.prompts.activeTab;
                return (
                    <Tab eventKey={items.docId} key={items.docId} title={
                        <div title={items.name}>
                            <div className="app-single-line">{items === activeTab ?
                                <strong>{items.name}</strong> : items.name}
                            </div>
                            <ButtonTabRemove doc={items}/>
                        </div>
                    }>
                        <EditMarkdown doc={items} mode={EditMode.EDIT}/>
                    </Tab>
                );
            })}
        </Tabs>
    );
});
