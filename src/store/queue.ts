const timeOut = (data: string, time: number = 1) => new Promise((res) => {
    setTimeout(() => {
        res(data);
    }, time * 1000);
});


export class Task {

    next: Promise<string>;

    res!: (val: string) => void;

    constructor(public name: string, public time: number) {
        this.next = new Promise(res => {
            this.res = res;
        });
        this.next.then(() => timeOut('success'));
        console.log(this.name);
    }

    execute() {
        this.res('');
        return this.next;
    }

}

export class Queue {
    items: Array<Task> = [];
    wait: boolean = false;
    timeout = 3000;
    key: number = 0;

    addItem(item: Task) {
        this.items.push(item);
    }

    execute() {
        this.wait = true;
        const task = this.items.shift();
        if (task) {
            return task.execute()
                .finally(() => this.setWait());
        } else {
            return Promise.reject(new Error('Error next task'))
                .finally(() => this.wait = false);
        }
    }

    setWait() {
        return new Promise((res) => {
            setTimeout(() => {
                this.wait = false;
                res(true);
            }, this.timeout);
        })
    }

    start() {
        this.key = setInterval(() => {
            if (this.wait || this.items.length === 0) return;
            this.execute();
        }, 1000);
    }

    stop() {
        clearInterval(this.key);
    }
}

const queue = new Queue();

const task1 = new Task('111', 1);
task1.next.then(data => {
    debugger;
    return queue.addItem(new Task(data, 2))
});

queue.addItem(task1);

//;
//queue.addItem(new Task('444', 5));
queue.start();