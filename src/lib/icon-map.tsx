import type { LucideIcon } from "lucide-react";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  BriefcaseBusiness,
  CarFront,
  CircleDollarSign,
  CookingPot,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  Plane,
  ReceiptText,
  ShoppingBag,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  salary: BriefcaseBusiness,
  freelance: Sparkles,
  food: UtensilsCrossed,
  groceries: ShoppingBag,
  health: HeartPulse,
  housing: House,
  mobility: CarFront,
  subscriptions: Smartphone,
  entertainment: CookingPot,
  education: GraduationCap,
  travel: Plane,
  cash: CircleDollarSign,
  wallet: Wallet,
  debit: ArrowDownCircle,
  income: ArrowUpCircle,
  savings: Landmark,
  default: ReceiptText,
};

export function getIcon(name: string) {
  return iconMap[name] ?? iconMap.default;
}
