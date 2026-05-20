import {Container, Nav, Navbar} from "react-bootstrap";
import {Link} from "react-router";
import {FileLoad} from "../components/FileLoad.tsx";
import {rootStore} from "../store/root.ts";
import {FileSave} from "../components/FileSave.tsx";
import type {AppDoc} from "../store/document.ts";
import {observer} from "mobx-react-lite";

export const TopNav = observer(() => {

    const onLoad = (doc: AppDoc) =>{
        const fileName = doc.file?.name;
        //debugger;
        //const text = source.split(/\$\$\d{1,3} .*?\n/).filter(t => !!t);
        //const [annotation, name, txt] = text;
        //rootStore.worker.addTab(file.name, hashCode(name), `${name}\n${txt}`, true);
        if(fileName)
        rootStore.worker.addTab(doc, true);

    }

    const onSave = async ()=>{
        const doc = rootStore.worker.activeTab;
        if(doc)
            doc.save();

        //await saveFile("Привет, этот текст сохранится в файл!");
    }
    return (
        <Navbar bg="dark" data-bs-theme="dark" fixed={'top'}>
            <Container>
                <Nav className="me-auto">
                    <Navbar.Brand href="#home">VEDA</Navbar.Brand>
                    <Nav.Link as={Link} to="/">Home</Nav.Link>
                    <Nav.Link as={Link} to="worker-space">Worker</Nav.Link>
                    <Nav.Link as={Link} to="test">Test</Nav.Link>
                    <FileLoad onLoad={onLoad}/>
                    <FileSave onSave={onSave} disabled={!rootStore.worker.activeTab}/>
                </Nav>
            </Container>
        </Navbar>
    )
});