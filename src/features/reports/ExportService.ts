import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as XLSX from 'xlsx';
import { ReceiptDocument } from '../../types/models';

const getFileUri = (fileName: string) => `${FileSystem.cacheDirectory}${fileName}`;

const buildCsv = (receipts: ReceiptDocument[]) => {
  const header = ['Vendor', 'Amount', 'Date', 'Category', 'Status', 'Receipt Number', 'School ID', 'User ID'];
  const rows = receipts.map((receipt) => [
    receipt.vendor,
    receipt.amount.toFixed(2),
    receipt.uploadDate,
    receipt.category,
    receipt.status,
    receipt.receiptNumber ?? '',
    receipt.schoolId,
    receipt.userId
  ]);
  return [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
};

const buildHtml = (receipts: ReceiptDocument[]) => {
  const rows = receipts
    .map(
      (receipt) => `
        <tr>
          <td>${receipt.vendor}</td>
          <td>${receipt.amount.toFixed(2)}</td>
          <td>${receipt.uploadDate}</td>
          <td>${receipt.category}</td>
          <td>${receipt.status}</td>
          <td>${receipt.receiptNumber ?? ''}</td>
          <td>${receipt.schoolId}</td>
          <td>${receipt.userId}</td>
        </tr>`
    )
    .join('');

  return `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #171717; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; }
          th { background: #f3f4f6; }
        </style>
      </head>
      <body>
        <h1>Receipt Export</h1>
        <table>
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Category</th>
              <th>Status</th>
              <th>Receipt Number</th>
              <th>School ID</th>
              <th>User ID</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </body>
    </html>`;
};

export const exportService = {
  async exportReceiptsToCsv(receipts: ReceiptDocument[]): Promise<string> {
    const csv = buildCsv(receipts);
    const uri = getFileUri(`receipts-${Date.now()}.csv`);
    await FileSystem.writeAsStringAsync(uri, csv, { encoding: FileSystem.EncodingType.UTF8 });
    await Sharing.shareAsync(uri, { mimeType: 'text/csv' });
    return uri;
  },

  async exportReceiptsToXlsx(receipts: ReceiptDocument[]): Promise<string> {
    const worksheet = XLSX.utils.json_to_sheet(
      receipts.map((receipt) => ({
        Vendor: receipt.vendor,
        Amount: receipt.amount.toFixed(2),
        Date: receipt.uploadDate,
        Category: receipt.category,
        Status: receipt.status,
        ReceiptNumber: receipt.receiptNumber ?? '',
        SchoolId: receipt.schoolId,
        UserId: receipt.userId
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Receipts');

    const wbout = XLSX.write(workbook, { type: 'base64', bookType: 'xlsx' });
    const uri = getFileUri(`receipts-${Date.now()}.xlsx`);
    await FileSystem.writeAsStringAsync(uri, wbout, { encoding: FileSystem.EncodingType.Base64 });
    await Sharing.shareAsync(uri, { mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    return uri;
  },

  async exportReceiptsToPdf(receipts: ReceiptDocument[]): Promise<string> {
    const html = buildHtml(receipts);
    const { uri } = await Print.printToFileAsync({ html });
    if (!(await Sharing.isAvailableAsync())) {
      return uri;
    }
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
    return uri;
  }
};
