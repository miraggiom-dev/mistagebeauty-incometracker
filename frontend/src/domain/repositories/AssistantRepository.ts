import type { AppUser } from "../entities/AppUser";

export type AssistantInput = {
  name: string;
  email: string;
};

export interface AssistantRepository {
  findAll(): Promise<AppUser[]>;
  invite(input: AssistantInput): Promise<AppUser>;
  update(id: string, input: AssistantInput): Promise<AppUser>;
  setActive(id: string, active: boolean): Promise<AppUser>;
}
