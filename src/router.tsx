import {createBrowserRouter} from "react-router";
import App from "./App.tsx";
import {HomePage} from "./pages/Home.tsx";
import {Laws} from "./pages/Laws.tsx";
import {Prompt} from "./pages/Prompt.tsx";

export const router = createBrowserRouter([
    {
        path: '/',
        element: <App/>,
        children: [
            {index: true, element: <HomePage/>},
            {path: 'prompt', element: <Prompt/>},
            {path: 'laws', element: <Laws/>},
        ],
    },
])