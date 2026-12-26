import { api } from 'codername/api';
import { sleepersState } from './sleep.js';


export const tick = () => {
    const now = api.now();
    const due = sleepersState.sleepers.filter((s) => s.at <= now);
    sleepersState.sleepers = sleepersState.sleepers.filter((s) => s.at > now);
    due.forEach((s) => s.resolve());
};
