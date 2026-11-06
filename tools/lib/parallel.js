// A small worker pool for the slow tools. Jobs are JSON. `modulePath` must export `runJob(job)`.
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';

const WORKER_URL = new URL('./worker.js', import.meta.url);

export function runParallel(modulePath, jobs, { workers, onResult } = {}) {
  const size = Math.min(workers ?? Math.max(1, availableParallelism() - 2), jobs.length || 1);
  return new Promise((resolve, reject) => {
    const results = new Array(jobs.length);
    let next = 0;
    let done = 0;
    if (!jobs.length) resolve(results);
    for (let k = 0; k < size; k++) {
      const w = new Worker(WORKER_URL, { workerData: { modulePath } });
      const feed = () => {
        if (next < jobs.length) {
          const id = next++;
          w.postMessage({ id, job: jobs[id] });
        } else {
          w.terminate();
        }
      };
      w.on('message', ({ id, result, error }) => {
        if (error) {
          reject(new Error(`job ${id}: ${error}`));
          return;
        }
        results[id] = result;
        done++;
        if (onResult) onResult(result, done, jobs.length);
        if (done === jobs.length) resolve(results);
        feed();
      });
      w.on('error', reject);
      feed();
    }
  });
}
