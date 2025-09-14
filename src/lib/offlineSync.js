import PouchDB from 'pouchdb-browser';

// Create or open the local database
const db = new PouchDB('edu_mvp_local');

// Save a score record locally
export async function saveScore(record) {
  const doc = {
    _id: 'score_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
    ...record
  };
  try {
    const res = await db.put(doc);
    console.log('Saved score', res);
    return res;
  } catch (e) {
    console.error('saveScore error', e);
    throw e;
  }
}

// Start syncing with remote CouchDB
export function startSync(remoteUrl) {
  if (!remoteUrl) {
    console.warn('startSync called without remoteUrl');
    return;
  }
  const remote = new PouchDB(remoteUrl);
  db.sync(remote, { live: true, retry: true })
    .on('change', info => console.log('Sync change', info))
    .on('paused', err => console.log('Sync paused', err))
    .on('active', () => console.log('Sync active'))
    .on('error', err => console.error('Sync error', err));
}

export default db;
