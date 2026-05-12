import {createBrowserRouter} from "react-router";
import App from "./App.tsx";
import {HomePage} from "./pages/Home.tsx";
import {TestPage} from "./pages/Test.tsx";
import {WorkerSpace} from "./pages/WorkerSpace.tsx";

export const router = createBrowserRouter([
    {
        path: '/',
        element: <App/>,
        children: [
            {index: true, element: <HomePage/>},
            {path: 'test', element: <TestPage/>},
            {path: 'worker-space', element: <WorkerSpace/>},
        ],
    },
])