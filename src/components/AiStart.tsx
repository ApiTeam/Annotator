import {Button} from "react-bootstrap";
import {CircleStarIcon} from 'lucide-react';
import {AppDoc} from "../store/document.ts";
import {AppAI} from "../store/ai.ts";
import {rootStore} from "../store/root.ts";
import {observer} from "mobx-react-lite";

export const AiStart = observer(() => {

    const onStart = async () => {
        const docVeda = rootStore.laws.docs.find(d => d.type === 'veda') as AppDoc;
        const docPrompt = rootStore.laws.docs.find(d => d.type === 'prompt') as AppDoc;

        const doc = new AppDoc({acceptText: '.*'});

        const logger = (values: string[]) => {
            const text = `${doc.text} ${values.join(';')}`;
            doc.setText(text)
        }

        const ai = new AppAI(docVeda, docPrompt, {
            maxIterations: 3,
            delayMs: 2000,
            tile: 'Аннотация',
            log: logger,
        });

        rootStore.laws.addTab(doc, true);

        await ai.execute();

    }
    return (
        <div>
            <Button onClick={onStart} variant="dark" disabled={!rootStore.laws.isValidDocs}><CircleStarIcon/></Button>
        </div>
    )
});