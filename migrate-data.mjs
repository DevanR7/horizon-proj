import { PrismaClient } from '@prisma/client';
import fs from 'node:fs/promises';
import path from 'node:path';

const OLD_DB_URL =
  process.env.OLD_DATABASE_URL ||
  'postgres://82685bce78dbfbf6c39dbaef067cf2444aba0a48cb793be6f8a87c002374ff9d:sk_TpFLV37oW35jaOrF2RZxB@db.prisma.io:5432/postgres?sslmode=require';

const NEW_DB_URL =
  process.env.NEW_DATABASE_URL ||
  'postgres://54eb9aed2a4c27d21aa39def5d9cdcaf95165ba215a4a54f607156758fc79655:sk_gQgmw4zBZ2zv04AOZLmeR@db.prisma.io:5432/postgres?sslmode=require';

const oldDb = new PrismaClient({
  datasources: { db: { url: OLD_DB_URL } },
});

const newDb = new PrismaClient({
  datasources: { db: { url: NEW_DB_URL } },
});

// Urutan wajib dari tabel induk ke tabel anak (foreign key) sesuai prisma/schema.prisma
const MODELS = [
  { delegate: 'user', table: 'User' },
  { delegate: 'adminAuditLog', table: 'AdminAuditLog' },
  { delegate: 'profile', table: 'Profile' },
  { delegate: 'experience', table: 'Experience' },
  { delegate: 'project', table: 'Project' },
  { delegate: 'projectImage', table: 'ProjectImage' },
  { delegate: 'message', table: 'Message' },
  { delegate: 'skill', table: 'Skill' },
  { delegate: 'metric', table: 'Metric' },
  { delegate: 'capabilityPillar', table: 'CapabilityPillar' },
  { delegate: 'processStep', table: 'ProcessStep' },
  { delegate: 'pageView', table: 'PageView' },
  { delegate: 'pageHeader', table: 'PageHeader' },
  { delegate: 'certification', table: 'Certification' },
  { delegate: 'activity', table: 'Activity' },
  { delegate: 'partner', table: 'Partner' },
  { delegate: 'resume', table: 'Resume' },
  { delegate: 'faqItem', table: 'FaqItem' },
  { delegate: 'exploreCard', table: 'ExploreCard' },
];

const BATCH_SIZE = 500;

async function resetSequence(client, tableName) {
  // Sinkronkan sequence autoincrement PostgreSQL agar insert baru tidak bentrok dengan ID lama
  await client.$executeRawUnsafe(`
    SELECT setval(
      pg_get_serial_sequence('"${tableName}"', 'id'),
      COALESCE((SELECT MAX(id) FROM "${tableName}"), 1),
      (SELECT MAX(id) IS NOT NULL FROM "${tableName}")
    );
  `);
}

async function main() {
  console.log('🔌 Menghubungkan ke DB lama dan DB baru...');
  await oldDb.$connect();
  await newDb.$connect();

  const backupData = {
    exportedAt: new Date().toISOString(),
    models: {},
  };

  // 1. Backup seluruh data dari DB lama ke memory & file JSON lokal
  for (const { delegate, table } of MODELS) {
    if (!oldDb[delegate]) {
      console.log(`⚠️ Model "${delegate}" tidak ditemukan di Prisma Client, dilewati.`);
      continue;
    }

    const records = await oldDb[delegate].findMany({
      orderBy: { id: 'asc' },
    });

    backupData.models[table] = records;
    console.log(`📥 Backup ${records.length} baris dari "${table}"`);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(process.cwd(), 'backups');
  const backupFile = path.join(backupDir, `db-backup-${timestamp}.json`);

  await fs.mkdir(backupDir, { recursive: true });
  await fs.writeFile(backupFile, JSON.stringify(backupData, null, 2), 'utf-8');
  console.log(`💾 File backup lokal tersimpan di: ${backupFile}`);

  // 2. Duplikasi data ke DB baru secara bertahap (batch)
  for (const { delegate, table } of MODELS) {
    const records = backupData.models[table];
    if (!records || records.length === 0) {
      console.log(`⏭️  Tabel "${table}" kosong, dilewati.`);
      continue;
    }

    let insertedCount = 0;
    for (let i = 0; i < records.length; i += BATCH_SIZE) {
      const chunk = records.slice(i, i + BATCH_SIZE);
      const result = await newDb[delegate].createMany({
        data: chunk,
        skipDuplicates: true,
      });
      insertedCount += result.count;
    }

    await resetSequence(newDb, table);
    console.log(
      `✅ "${table}": ${insertedCount} baris baru disalin (total sumber: ${records.length}), sequence ID disinkronkan.`
    );
  }

  console.log('\n🎉 Selesai! Data DB lama berhasil dibackup ke JSON dan diduplikasi ke DB baru.');
}

main()
  .catch((error) => {
    console.error('❌ Terjadi error saat migrasi:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await oldDb.$disconnect();
    await newDb.$disconnect();
  });
