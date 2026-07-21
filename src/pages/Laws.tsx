import {Tab, Tabs} from "react-bootstrap";
import {observer} from "mobx-react-lite";
import {rootStore} from "../store/root.ts";
import {EditMarkdown, EditMode} from "../components/EditMarkdown.tsx";
import {ButtonOpenWindow, ButtonTabRemove} from "../components/TabButtont.tsx";

export const Laws = observer(() => {

    const onSelect = (key: string | null) => {
        rootStore.laws.setActiveTab(key as string);
    }
    return (
        <Tabs
            activeKey={rootStore.laws.activeTab?.docId}
            transition={false}
            id="noanim-tab-example"
            className="mb-3"
            onSelect={onSelect}
        >
            {rootStore.laws.docs.map(worker => {
                const activeTab = rootStore.laws?.activeTab;
                return (
                    <Tab eventKey={worker.docId} key={worker.docId} title={
                        <div title={worker.name}>
                            <div className="app-single-line">{worker === activeTab ?
                                <strong>{worker.name}</strong> : worker.name}
                            </div>
                            <ButtonOpenWindow doc={worker}/>
                            <ButtonTabRemove doc={worker}/>
                        </div>
                    }>
                        <EditMarkdown doc={worker} mode={EditMode.VIEW}/>
                    </Tab>
                )
            })}
        </Tabs>
    )
});