export type ReimbursementStatus = 'Not Reimbursed' | 'Partially Reimbursed' | 'Fully Reimbursed';

export type ReceiptCategory =
  | 'Office Supplies'
  | 'Classroom Materials'
  | 'Technology'
  | 'Travel'
  | 'Food & Refreshments'
  | 'Maintenance'
  | 'Events'
  | 'Training'
  | 'Other'
  | string;

export interface ApprovalRecord {
  id: string;
  action: 'Submitted' | 'Edited' | 'Approved' | 'Rejected' | 'Reimbursed';
  userId: string;
  userName: string;
  role: string;
  comment?: string;
  timestamp: string;
}

export interface ReimbursementRecord {
  reimbursementAmount: number;
  reimbursementStatus: ReimbursementStatus;
  reimbursementDate?: string;
  reimbursementMethod?: string;
  reimbursementReference?: string;
}

export interface ReceiptDocument {
  id: string;
  schoolId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  vendor: string;
  amount: number;
  receiptNumber?: string;
  uploadDate: string;
  category: ReceiptCategory;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Reimbursed';
  uploadedImageUrl?: string;
  ocrText?: string;
  ocrConfidence?: number;
  correctedData?: Partial<{
    vendor: string;
    amount: number;
    date: string;
    category: ReceiptCategory;
  }>;
  approvalHistory: ApprovalRecord[];
  reimbursementHistory: ReimbursementRecord[];
  comments?: string[];
}

export interface SchoolRecord {
  id: string;
  name: string;
  timeZone: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  schoolId: string;
  role: 'user' | 'admin' | 'owner';
  notificationPreferences: {
    receiptApproved: boolean;
    receiptRejected: boolean;
    reimbursementPaid: boolean;
    newReceiptSubmitted: boolean;
  };
}
