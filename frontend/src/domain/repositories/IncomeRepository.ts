import type { Income } from "../entities/Income";

export interface IncomeRepository {
  findAll(): Promise<Income[]>;

  create(input: {
    date: string;
    amount: number;
    paymentMethodId: string;
    note?: string;
  }): Promise<Income>;

  update(
    id: string,
    input: {
      date: string;
      amount: number;
      paymentMethodId: string;
      note?: string;
    },
  ): Promise<Income>;

  delete(id: string): Promise<void>;
}
