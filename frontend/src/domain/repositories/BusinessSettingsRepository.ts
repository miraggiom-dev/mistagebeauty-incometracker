export interface BusinessSettings {
  businessName: string;
  ownerName: string;
  description: string;
  monthlyGoal: number;
}

export interface BusinessSettingsRepository {
  find(): Promise<BusinessSettings | null>;
  save(settings: BusinessSettings): Promise<BusinessSettings>;
}
