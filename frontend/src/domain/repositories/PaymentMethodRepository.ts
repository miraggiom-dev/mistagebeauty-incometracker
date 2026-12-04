import type { PaymentMethod } from "../entities/PaymentMethod";

export interface PaymentMethodRepository {
  findAll(): Promise<PaymentMethod[]>;

  create(input: { name: string; color: string }): Promise<PaymentMethod>;

  update(
    id: string,
    input: {
      name: string;
      color: string;
    },
  ): Promise<PaymentMethod>;

  setActive(id: string, active: boolean): Promise<void>;

  delete(id: string): Promise<void>;
}
