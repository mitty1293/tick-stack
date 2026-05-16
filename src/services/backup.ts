import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getDb } from '../db/database';
import { getChores, getAllLogs, Chore, ChoreLog } from '../db/queries';

interface BackupData {
  chores: Chore[];
  chore_logs: ChoreLog[];
}

export async function exportData() {
  try {
    const chores = await getChores();
    const chore_logs = await getAllLogs();
    
    const backupData: BackupData = { chores, chore_logs };
    const jsonStr = JSON.stringify(backupData, null, 2);
    
    const file = new FileSystem.File(FileSystem.Paths.document, 'tickstack_backup.json');
    file.write(jsonStr);
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(file.uri);
    } else {
      alert('共有機能が利用できません');
    }
  } catch (error) {
    console.error('Backup export failed:', error);
    alert('エクスポートに失敗しました');
  }
}

export async function importData() {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return;
    }

    const fileUri = result.assets[0].uri;
    const file = new FileSystem.File(fileUri);
    const jsonStr = await file.text();
    const backupData = JSON.parse(jsonStr) as BackupData;

    if (!backupData.chores || !backupData.chore_logs) {
      throw new Error('Invalid backup file format');
    }

    const db = await getDb();
    
    // DBを一度クリアしてインポート
    await db.execAsync('PRAGMA foreign_keys = OFF;');
    try {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          DELETE FROM chore_logs;
          DELETE FROM chores;
        `);

        // choresのインポート
        for (const chore of backupData.chores) {
          await db.runAsync(
            'INSERT INTO chores (id, name, target_interval_days) VALUES (?, ?, ?)',
            chore.id,
            chore.name,
            chore.target_interval_days
          );
        }

        // chore_logsのインポート
        for (const log of backupData.chore_logs) {
          await db.runAsync(
            'INSERT INTO chore_logs (id, chore_id, done_at) VALUES (?, ?, ?)',
            log.id,
            log.chore_id,
            log.done_at
          );
        }
      });
    } finally {
      await db.execAsync('PRAGMA foreign_keys = ON;');
    }
    
    alert('バックアップからの復元が完了しました');
  } catch (error) {
    console.error('Backup import failed:', error);
    alert('インポートに失敗しました。ファイル形式が正しいか確認してください。');
  }
}
