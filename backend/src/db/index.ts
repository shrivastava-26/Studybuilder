import { migrate } from './migrate';
import { seed } from './seed';

export { default as db } from './connection';

export const initDb = () => {
  migrate();
  seed();
};
