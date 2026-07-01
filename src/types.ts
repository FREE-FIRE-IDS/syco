export interface Transaction {
  id: string;
  senderName: string;
  receiverName: string;
  senderAccount: string;
  receiverAccount: string;
  amount: number;
  date: string; // e.g., "03 August, 2025"
  time: string; // e.g., "02:35 PM"
  tid: string;
  paymentMethod: string; // e.g., "RAAST - PK*********************5785"
  type: 'Sent' | 'Received';
  status: string; // "Successful", "Pending", etc.
  remarks: string;
  category?: string; // e.g., "Money Transfer", "Salary", "Food", etc.
}

export type WalletType = 'JazzCash' | 'Other Wallet';


export interface ReceiptData {
  receiverName: string;
  receiverMobile: string;
  walletType: WalletType;
  senderName: string;
  senderMobile: string;
  amount: string;
  tid: string;
  dateTime: string;
  fee: string; // "Rs. 0.00"
  showNotification?: boolean;
  notificationMessage?: string;
}

export interface FieldStyle {
  x: number;
  y: number;
  size: number;
  color: string;
  maskW: number;
  maskH: number;
  maskColor: string;
  align: 'left' | 'center' | 'right';
  bold: boolean;
}

export interface RaastData {
  receivedAmount: string;
  sentAmount: string;
  date: string;
  paymentType: string; // Default: "raast pk money transfer b2c"
  box1Label: string;
  box1Value: string;
  box2Label: string;
  box2Value: string;
  box3Label: string;
  box3Value: string;
  box4Label: string;
  box4Value: string;
  logoType: 'Meezan' | 'HBL' | 'Raast Only';
  bankName: string;
  transactionStatus: string;
  editorType: 'Template' | 'ImageBackground';
  bgImage: string;
  fieldStyles: Record<string, FieldStyle>;
}

