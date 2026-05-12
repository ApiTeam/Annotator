import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css'
import {Outlet} from 'react-router'
import {TopNav} from "./navigate/TopNav.tsx";
import type {PropsWithChildren} from "react";

const AppContainer = (props: PropsWithChildren)=> {
    return (
        <div className='app-container'>
            {props.children}
        </div>
    )
}


function App() {
    return (
        <div>
            <TopNav/>
            <AppContainer>
                <Outlet/>
            </AppContainer>
        </div>
    )
}

export default App
