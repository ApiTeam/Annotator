import {Container, Nav, Navbar} from "react-bootstrap";
import {Link, useMatch} from "react-router";
import {FileLoad} from "../components/FileLoad.tsx";
import {rootStore} from "../store/root.ts";
import {FileSave} from "../components/FileSave.tsx";
import type {AppDoc} from "../store/document.ts";
import {observer} from "mobx-react-lite";
import {AiStart} from "../components/AiStart.tsx";
import {InfoIcon} from "lucide-react";

// eslint-disable-next-line react-refresh/only-export-components
const ToolsForDocs = () => {
    const onLoad = (doc: AppDoc) => {
        const fileName = doc.file?.name;
        //debugger;
        //const text = source.split(/\$\$\d{1,3} .*?\n/).filter(t => !!t);
        //const [annotation, name, txt] = text;
        //rootStore.worker.addTab(file.name, hashCode(name), `${name}\n${txt}`, true);
        if (fileName)
            rootStore.laws.addTab(doc, true);

    }

    const onSave = async () => {
        const doc = rootStore.laws.activeTab;
        if (doc)
            await doc.save();

        //await saveFile("Привет, этот текст сохранится в файл!");
    }

    return (
        <>
            <Navbar.Text className="me-auto">Status: <InfoIcon/></Navbar.Text>
            <Nav className="">
                <AiStart/>
                <FileLoad onLoad={onLoad} options={{acceptText: '.txt'}}/>
                <FileSave onSave={onSave} disabled={!rootStore.laws.activeTab}/>

            </Nav>
        </>
    )
}


// eslint-disable-next-line react-refresh/only-export-components
const ToolsForPrompt = () => {
    const onLoad = (doc: AppDoc) => {
        const fileName = doc.file?.name;
        if (fileName)
            rootStore.prompts.addTab(doc, true);

    }

    const onSave = async () => {
        const doc = rootStore.laws.activeTab;
        if (doc)
            await doc.save();

        //await saveFile("Привет, этот текст сохранится в файл!");
    }

    return (
        <Nav className="">
            <FileLoad onLoad={onLoad} options={{acceptText: ['.md']}}/>
            <FileSave onSave={onSave} disabled={!rootStore.laws.activeTab}/>
        </Nav>
    )
}

export const TopNav = observer(() => {

    //const isActiveRoot = !!useMatch('');
    const isActiveLaws = !!useMatch('laws');
    const isActivePrompt = !!useMatch('prompt');

    return (
        <Navbar bg="dark" data-bs-theme="dark" fixed={'top'}>
            <Container>
                <Nav className="me-auto">
                    <Navbar.Brand as={Link} to="">VEDA</Navbar.Brand>
                    {/*<Nav.Link active={isActiveRoot} as={Link} to="">Home</Nav.Link>*/}
                    <Nav.Link active={isActiveLaws} as={Link} to="laws">Документы</Nav.Link>
                    <Nav.Link active={isActivePrompt} as={Link} to="prompt">Инструкции</Nav.Link>
                </Nav>
                {isActiveLaws && <ToolsForDocs/>}
                {isActivePrompt && <ToolsForPrompt/>}
            </Container>
        </Navbar>
    )
});