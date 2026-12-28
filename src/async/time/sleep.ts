import { api } from 'codername/api';
import { install } from '../../modularizing.js';
import * as timeCallbacks from './callbacks.js';

install(timeCallbacks);

export const sleepersState: { sleepers: { at: number; resolve: () => void }[] } = { sleepers: [] };
export const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
        sleepersState.sleepers.push({ at: api.now() + ms, resolve });
    });
