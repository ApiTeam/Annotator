import {Button} from "react-bootstrap";
import {Sparkles} from "lucide-react";
import {useNavigate} from "react-router";
import {toast} from "react-hot-toast";
import {AppAI} from "../store/ai.ts";
import {rootStore} from "../store/root.ts";
import {taskStatusStore} from "../store/taskStatus.ts";
import {observer} from "mobx-react-lite";

const errorText = (message: string) => {
    const text = message.trim();
    if (!text) {
        return 'Не удалось выполнить прогон';
    }
    return text.length > 200 ? `${text.slice(0, 197)}…` : text;
};

export const AiStart = observer(() => {
    const navigate = useNavigate();
    const hasRunningRun = rootStore.runs.items.some(run => run.status === 'running');

    const onStart = async () => {
        // Двойная защита от повторного запуска: глобальный статус и сами прогоны.
        if (taskStatusStore.isRunning || rootStore.runs.items.some(run => run.status === 'running')) {
            return;
        }

        const docSource = rootStore.laws.activeTab;
        const docPrompt = rootStore.prompts.activeTab;

        if (!docSource || !docPrompt) {
            return;
        }

        const run = rootStore.runs.start(docSource, docPrompt);
        const ai = new AppAI(docSource, docPrompt, run);

        navigate('/run');

        const finishedRun = await ai.execute();

        if (finishedRun.status === 'done') {
            toast.success('Аннотация готова');
        } else {
            toast.error(errorText(finishedRun.error), {duration: 6000});
        }
    };

    return (
        <div>
            <Button
                onClick={onStart}
                variant="dark"
                disabled={
                    hasRunningRun ||
                    (!taskStatusStore.isReady && !taskStatusStore.isDone && !taskStatusStore.isFailed)
                }
                title="Начать обработку"
            >
                <Sparkles size={18}/>
            </Button>
        </div>
    );
});
