export async function exportBackup(json: string) {
  const a = document.createElement('a');
  a.href = `data:application/json;charset=utf-8,${encodeURIComponent(json)}`;
  a.download = 'mizan-backup.json';
  a.click();
}
