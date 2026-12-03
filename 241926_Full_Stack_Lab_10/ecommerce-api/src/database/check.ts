import dataSource from './data-source';
async function main() { await dataSource.initialize(); const [{ version }] = await dataSource.query('SELECT version()'); console.log('PostgreSQL connected:', version); await dataSource.destroy(); }
main().catch(error => { console.error('Database check failed:', error.message); process.exitCode = 1; });
