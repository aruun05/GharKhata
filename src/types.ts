export type Language = 'EN' | 'HI';

export type Role = 'Admin' | 'Husband' | 'Wife' | 'Child';

export interface FamilyMember {
  id: string;
  name: string;
  role: Role;
  avatarUrl: string;
}

export interface UserProfile {
  name: string;
  mobile: string;
  address: string;
  profilePic: string;
  familyMembers: FamilyMember[];
}

export type ExpenseCategory =
  | 'Milk'
  | 'Vegetable'
  | 'Grocery'
  | 'Electricity'
  | 'Water'
  | 'Gas'
  | 'Internet'
  | 'School Fees'
  | 'Medicine'
  | 'Fuel'
  | 'Rent'
  | 'Salary'
  | 'Custom';

export type PaymentMethod = 'Cash' | 'UPI' | 'Bank Transfer' | 'Credit Card' | 'Debit Card';

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  notes: string;
  photoUrl?: string;
  paymentMethod: PaymentMethod;
  recordedBy: string; // family member name
}

export interface MilkRecord {
  id: string;
  vendorName: string;
  quantity: number; // liters
  ratePerLiter: number; // INR
  paidAmount: number;
  pendingAmount: number;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface VegetableRecord {
  id: string;
  shopName: string;
  amount: number;
  date: string; // YYYY-MM-DD
  notes: string;
  photoUrl?: string;
}

export interface RationItem {
  id: string;
  name: string;
  currentStock: number; // e.g. kg or units
  minStock: number; // for low stock alerts
  unit: string; // 'kg' | 'liter' | 'packet' | 'pc'
  lastPurchasedDate?: string;
}

export interface PersonAccount {
  id: string;
  name: string;
  mobile: string;
  address: string;
  photoUrl?: string;
}

export interface UdhaarEntry {
  id: string;
  personId: string;
  personName: string;
  amount: number;
  type: 'GIVEN' | 'TAKEN';
  date: string; // YYYY-MM-DD
  notes: string;
  dueDate?: string;
  settled: boolean;
}

export interface Budget {
  category: ExpenseCategory | 'Total';
  limitAmount: number;
  spentAmount: number;
}

export interface AppNotification {
  id: string;
  textEn: string;
  textHi: string;
  type: 'payment' | 'milk' | 'grocery' | 'emi' | 'bill' | 'recovery';
  dueDate?: string;
  amount?: number;
  read: boolean;
}

export interface AppState {
  expenses: Expense[];
  milkRecords: MilkRecord[];
  vegetableRecords: VegetableRecord[];
  rationItems: RationItem[];
  persons: PersonAccount[];
  udhaarEntries: UdhaarEntry[];
  budgets: Budget[];
  notifications: AppNotification[];
  profile: UserProfile;
}
