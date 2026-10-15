import { format } from 'date-fns';

/**
 * 日付文字列（YYYY-MM-DD形式）を日本語形式（yyyy年MM月dd日）にフォーマット
 * サーバー/クライアントで一貫した処理を保証
 */
export function formatDate(dateString: string): string {
  // タイムゾーンを考慮してパース（UTCの00:00:00として扱う）
  const date = new Date(dateString + 'T00:00:00');
  return format(date, 'yyyy年MM月dd日');
}

/**
 * 日付文字列をISO 8601形式のdateTime属性用に正規化
 * Dateオブジェクトの場合は文字列に変換
 */
export function normalizeDateTime(date: string | Date): string {
  if (typeof date === 'string') {
    return date;
  }
  return date.toISOString().split('T')[0];
}

