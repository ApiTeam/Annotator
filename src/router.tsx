import {createBrowserRouter} from "react-router";
import App from "./App.tsx";
import {HomePage} from "./pages/Home.tsx";
import {Laws} from "./pages/Laws.tsx";
import {Prompt} from "./pages/Prompt.tsx";
import {RouteError} from "./pages/RouteError.tsx";
import {RunPage} from "./pages/Run.tsx";

export const router = createBrowserRouter([
    {
        path: '/',
        element: <App/>,
        errorElement: <RouteError/>,
        children: [
            {index: true, element: <HomePage/>},
            {path: 'prompt', element: <Prompt/>},
            {path: 'laws', element: <Laws/>},
            {path: 'run', element: <RunPage/>},
        ],
    },
]);
