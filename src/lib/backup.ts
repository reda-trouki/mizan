import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function exportBackup(json: string) {
  const file = new File(Paths.cache, 'mizan-backup.json');
  file.create({ overwrite: true });
  file.write(json);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}
