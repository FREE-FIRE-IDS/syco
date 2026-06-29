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
}
