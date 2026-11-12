import {Button, Container, Nav, Navbar} from "react-bootstrap";
import {Link, useMatch} from "react-router";
import {FileLoad} from "../components/FileLoad.tsx";
import {rootStore} from "../store/root.ts";
import {FileSave} from "../components/FileSave.tsx";
import {AppDoc} from "../store/document.ts";
import {observer} from "mobx-react-lite";
import {AiStart} from "../components/AiStart.tsx";
import {StatusIndicator} from "../components/TaskStatusIndicator.tsx";
import {Toaster} from "react-hot-toast";
import {FilePlus2} from "lucide-react";

let nextDraftNumber = 1;

// eslint-disable-next-line react-refresh/only-export-components
const ToolsForDocs = () => {
    const onLoad = (doc: AppDoc) => {
        rootStore.laws.addTab(doc, true);
    };

    const onNew = () => {
        const doc = new AppDoc({
            acceptText: '.txt',
            name: `Документ ${nextDraftNumber++}.txt`,
            editable: true,
        });
        rootStore.laws.addTab(doc, true);
    };

    return (
        <>
            <Navbar.Text className="me-auto"><StatusIndicator/></Navbar.Text>
            <Nav className="align-items-center gap-2">
                <FileLoad onLoad={onLoad} options={{acceptText: '.txt'}}/>
                <Button onClick={onNew} variant="dark" title="Новый документ (вставить текст)">
                    <FilePlus2 size={18}/>
                </Button>
                <AiStart/>
            </Nav>
        </>
    );
};

const ToolsForPrompt = observer(() => {
    const onLoad = (doc: AppDoc) => {
        rootStore.prompts.addTab(doc, true);
    };

    const onSave = async () => {
        const doc = rootStore.prompts.activeTab;
        if (doc) {
            await doc.save();
        }
    };

    return (
        <Nav className="align-items-center gap-2">
            <FileLoad onLoad={onLoad} options={{acceptText: ['.md']}}/>
            <FileSave onSave={onSave} disabled={!rootStore.prompts.activeTab}/>
        </Nav>
    );
});

export const TopNav = observer(() => {
    const isActiveLaws = !!useMatch('laws');
    const isActivePrompt = !!useMatch('prompt');
    const isActiveRun = !!useMatch('run');

    return (
        <Navbar bg="dark" data-bs-theme="dark" fixed="top">
            <Container>
                <Nav className="me-auto">
                    <Navbar.Brand as={Link} to="">Annotator</Navbar.Brand>
                    <Nav.Link active={isActiveLaws} as={Link} to="laws">Документы</Nav.Link>
                    <Nav.Link active={isActivePrompt} as={Link} to="prompt">Инструкции</Nav.Link>
                    {rootStore.runs.items.length > 0 && (
                        <Nav.Link active={isActiveRun} as={Link} to="run">Результат</Nav.Link>
                    )}
                </Nav>
                {isActiveLaws && <ToolsForDocs/>}
                {isActivePrompt && <ToolsForPrompt/>}
            </Container>
            <Toaster position="bottom-right"/>
        </Navbar>
    );
});
