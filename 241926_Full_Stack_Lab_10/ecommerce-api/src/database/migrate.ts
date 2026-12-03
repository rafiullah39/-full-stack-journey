import dataSource from './data-source';
async function main() { await dataSource.initialize(); const migrations = await dataSource.runMigrations(); console.log('Applied migrations:', migrations.map(x => x.name)); await dataSource.destroy(); }
main().catch(error => { console.error('Migration failed:', error.message); process.exitCode = 1; });
