import { parentPort, workerData } from 'node:worker_threads';

const mod = await import(workerData.modulePath);
parentPort.on('message', async ({ id, job }) => {
  try {
    parentPort.postMessage({ id, result: await mod.runJob(job) });
  } catch (e) {
    parentPort.postMessage({ id, error: `${e.message}\n${e.stack}` });
  }
});
