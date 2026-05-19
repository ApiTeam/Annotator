class DataRes {
    messages: string[] = []
}

class Task {
    constructor(private data: DataRes, public nextTask?: Task) {
    }

    //next(err:Error | null, data: DataRes) {}

    execute() {
        this.data.messages.push('run request');
    }
}

const data = new DataRes();

const task = new Task(data);
//task.next(new Task(data));



task.execute();