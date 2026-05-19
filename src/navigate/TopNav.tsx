import {Container, Nav, Navbar} from "react-bootstrap";
import {Link} from "react-router";
import {FileLoad} from "../components/FileLoad.tsx";
import {rootStore} from "../store/root.ts";
import {hashCode, saveFile} from "../utils.ts";
import {FileSave} from "../components/FileSave.tsx";

export const TopNav = () => {

    const onLoad = (source: string, file: any) =>{
        const fileName = file.name;
        //debugger;
        //const text = source.split(/\$\$\d{1,3} .*?\n/).filter(t => !!t);
        //const [annotation, name, txt] = text;
        //rootStore.worker.addTab(file.name, hashCode(name), `${name}\n${txt}`, true);
        rootStore.worker.addTab(fileName, hashCode(fileName), source);

    }

    const onSave = async ()=>{
        const text = rootStore.worker.activeTab?.content;
        console.log(text);
        await saveFile("Привет, этот текст сохранится в файл!");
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
                    <FileSave onSave={onSave}/>
                </Nav>
            </Container>
        </Navbar>
    )
}