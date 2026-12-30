export function installPromise(): void {
    type Job = () => void;
    type Settled =
        | { status: "fulfilled"; value: any }
        | { status: "rejected"; reason: any };

    const root: any = globalThis;
    const jobs: Job[] = [];

    let running = false;

    const enqueue = (...added: Job[]): void => {
        jobs.push(...added);
        if (running) return;
        running = true;
        while (jobs.length) {
            try {
                jobs.shift()!();
            } catch (e) {
                throw e;
            }
        }
        running = false;
    };

    class PromisePolyfill {
        private state: 0 | 1 | 2 = 0;
        private value: any;
        private queue: Job[] = [];
        private handled = false;

        constructor(executor: (resolve: (v?: any) => void, reject: (e?: any) => void) => void) {
            let done = false;
            const resolve = (v?: any) => {
                if (done) return;
                done = true;
                this.adopt(v);
            };
            const reject = (e?: any) => {
                if (done) return;
                done = true;
                this.settle(2, e);
            };
            try {
                executor(resolve, reject);
            } catch (e) {
                reject(e);
            }
        }

        private settle(state: 1 | 2, value: any): void {
            this.state = state;
            this.value = value;
            if (state === 2) {
                const report = () => {
                    if (!this.handled) throw this.value;
                };
                if (typeof root.setTimeout === "function") root.setTimeout(report, 0);
                else if (typeof root.queueMicrotask === "function") root.queueMicrotask(report);
                else report();
            }
            const queued = this.queue;
            this.queue = [];
            enqueue(...queued);
        }

        private adopt(v: any): void {
            let called = false;
            const once = (fn: (x: any) => void) => (x: any) => {
                if (called) return;
                called = true;
                fn(x);
            };
            const fail = once((e) => this.settle(2, e));
            try {
                if (v === this) throw new TypeError("Chaining cycle detected");
                const then = v !== null && (typeof v === "object" || typeof v === "function") ? v.then : undefined;
                if (typeof then !== "function") return this.settle(1, v);
                enqueue(() => {
                    try {
                        then.call(v, once((x) => this.adopt(x)), fail);
                    } catch (e) {
                        fail(e);
                    }
                });
            } catch (e) {
                fail(e);
            }
        }

        then(onFulfilled?: any, onRejected?: any): PromisePolyfill {
            this.handled = true;
            return new PromisePolyfill((resolve, reject) => {
                const job = () => {
                    const callback = this.state === 1 ? onFulfilled : onRejected;
                    if (typeof callback !== "function") {
                        (this.state === 1 ? resolve : reject)(this.value);
                        return;
                    }
                    try {
                        resolve(callback(this.value));
                    } catch (e) {
                        reject(e);
                    }
                };
                if (this.state === 0) this.queue.push(job);
                else enqueue(job);
            });
        }

        catch(onRejected?: any): PromisePolyfill {
            return this.then(undefined, onRejected);
        }

        finally(onFinally?: any): PromisePolyfill {
            if (typeof onFinally !== "function") return this.then(onFinally, onFinally);
            return this.then(
                (value: any) => PromisePolyfill.resolve(onFinally()).then(() => value),
                (reason: any) =>
                    PromisePolyfill.resolve(onFinally()).then(() => {
                        throw reason;
                    }),
            );
        }

        static resolve(value?: any): PromisePolyfill {
            return value instanceof PromisePolyfill ? value : new PromisePolyfill((resolve) => resolve(value));
        }

        static reject(reason?: any): PromisePolyfill {
            return new PromisePolyfill((_, reject) => reject(reason));
        }

        static all(iterable: Iterable<any>): PromisePolyfill {
            return new PromisePolyfill((resolve, reject) => {
                const items = Array.from(iterable);
                const results = new Array(items.length);
                let left = items.length;
                if (!left) resolve(results);
                items.forEach((item, i) => {
                    PromisePolyfill.resolve(item).then((value: any) => {
                        results[i] = value;
                        if (--left === 0) resolve(results);
                    }, reject);
                });
            });
        }

        static allSettled(iterable: Iterable<any>): PromisePolyfill {
            return PromisePolyfill.all(
                Array.from(iterable, (item) =>
                    PromisePolyfill.resolve(item).then(
                        (value: any): Settled => ({ status: "fulfilled", value }),
                        (reason: any): Settled => ({ status: "rejected", reason }),
                    ),
                ),
            );
        }

        static any(iterable: Iterable<any>): PromisePolyfill {
            return new PromisePolyfill((resolve, reject) => {
                const items = Array.from(iterable);
                const errors = new Array(items.length);
                let left = items.length;
                const fail = () => {
                    const message = "All promises were rejected";
                    const error = root.AggregateError
                        ? new root.AggregateError(errors, message)
                        : Object.assign(new Error(message), { name: "AggregateError", errors });
                    reject(error);
                };
                if (!left) fail();
                items.forEach((item, i) => {
                    PromisePolyfill.resolve(item).then(resolve, (reason: any) => {
                        errors[i] = reason;
                        if (--left === 0) fail();
                    });
                });
            });
        }

        static race(iterable: Iterable<any>): PromisePolyfill {
            return new PromisePolyfill((resolve, reject) => {
                for (const item of Array.from(iterable)) {
                    PromisePolyfill.resolve(item).then(resolve, reject);
                }
            });
        }

        static withResolvers() {
            let resolve!: (v?: any) => void;
            let reject!: (e?: any) => void;
            const promise = new PromisePolyfill((res, rej) => {
                resolve = res;
                reject = rej;
            });
            return { promise, resolve, reject };
        }

        static try(fn: (...args: any[]) => any, ...args: any[]): PromisePolyfill {
            return new PromisePolyfill((resolve) => resolve(fn(...args)));
        }
    }

    root.Promise = PromisePolyfill;
}