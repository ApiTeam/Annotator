import {Container, Nav, Navbar} from "react-bootstrap";
import {Link} from "react-router";
import {FileLoad} from "../components/FileLoad.tsx";

export const TopNav = () => {
    return (
        <Navbar bg="dark" data-bs-theme="dark" fixed={'top'}>
            <Container>
                <Nav className="me-auto">
                    <Navbar.Brand href="#home">VEDA</Navbar.Brand>
                    <Nav.Link as={Link} to="/">Home</Nav.Link>
                    <Nav.Link as={Link} to="worker-space">Worker</Nav.Link>
                    <Nav.Link as={Link} to="test">Test</Nav.Link>
                    <FileLoad/>
                </Nav>
            </Container>
        </Navbar>
    )
}