import {CloseButton, Tab, Tabs} from "react-bootstrap";
import {observer} from "mobx-react-lite";
import {rootStore} from "../store/root.ts";

/*
const TabContent = (props: { worker: AppTab }) => {
    const worker = props.worker;

    debugger;

    const onRemove = (key: string) => {
        rootStore.worker.removeTab(key);
    }

    return (
        <Tab eventKey={worker.eventKey} title={
            <span style={{fontSize: '0.9rem'}}>{worker.title}
                <CloseButton className="ms-2" style={{fontSize: '0.5rem'}} onClick={() => onRemove(worker.eventKey)}/>
        </span>
        }>
            Tab content for Profile
        </Tab>
    )
}
 */

export const WorkerSpace = observer(() => {
    console.log(rootStore.worker.tabs.length);
    const onRemove = (key: string) => {
        rootStore.worker.removeTab(key);
    }
    const onSelect = (key: string | null) => {
        rootStore.worker.setActiveTab(key as string);
    }
    return (
        <Tabs
            activeKey={rootStore.worker.activeTab?.eventKey}
            // transition={false}
            id="noanim-tab-example"
            className="mb-3"
            onSelect={onSelect}
        >
            {rootStore.worker.tabs.map(worker => {
                console.log(worker);
                //return <TabA key={worker.eventKey} worker={worker}/>
                return (
                    <Tab eventKey={worker.eventKey} title={
                        <span style={{fontSize: '0.9rem'}}>{worker.title}
                            <CloseButton className="ms-2" style={{fontSize: '0.5rem'}}
                                         onClick={() => onRemove(worker.eventKey)}/>
                        </span>
                    }>
                        Tab content for Profile
                    </Tab>
                )
            })}
        </Tabs>
    )
});