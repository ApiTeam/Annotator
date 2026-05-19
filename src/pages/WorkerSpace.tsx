import {Tab, Tabs} from "react-bootstrap";
import {observer} from "mobx-react-lite";
import {rootStore} from "../store/root.ts";
import {EditMarkdown} from "../components/EditMarkdown.tsx";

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

    const onRemove = (key: string) => {
        rootStore.worker.removeTab(key);
    }
    const onSelect = (key: string | null) => {
        rootStore.worker.setActiveTab(key as string);
    }
    return (
        <Tabs
            activeKey={rootStore.worker.activeTab?.eventKey}
            transition={false}
            id="noanim-tab-example"
            className="mb-3"
            onSelect={onSelect}
        >
            {rootStore.worker.tabs.map(worker => {
                //return <TabA key={worker.eventKey} worker={worker}/>
                const activeTab = rootStore.worker?.activeTab;
                return (
                    <Tab eventKey={worker.eventKey} key={worker.eventKey} title={
                        <span style={{fontSize: '0.9rem'}}>
                            {worker === activeTab ? <b>{worker.title}</b> : worker.title}
                            <span
                                role="button"
                                aria-label="Close"
                                className="ms-2 tab-close-icon"
                                onClick={() => onRemove(worker.eventKey)}
                                style={{cursor: 'pointer', lineHeight: 1, fontSize: '1.1rem'}}
                            > × </span>
                        </span>
                    }>
                        {/*<pre className="app-context-doc">{worker.content}</pre>*/}
                        <EditMarkdown content={worker.content}/>
                    </Tab>
                )
            })}
        </Tabs>
    )
});