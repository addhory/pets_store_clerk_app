import type { IUser } from "@/contexts/AuthContext";
import axios, { AxiosError, type AxiosPromise } from "axios";

export type PetStatus = "available" | "pending" | "sold";

export interface Category {
  id: number;
  name: string;
}

export interface Tag {
  id: number;
  name: string;
}

export interface Pet {
  id: number;
  category?: Category;
  name: string;
  photoUrls: string[];
  tags?: Tag[];
  status: PetStatus;
}

export interface Inventory {
  approved?: number;
  placed?: number;
  delivered?: number;
}

const api = axios.create({
  baseURL: "http://localhost:8080/api/v3",
  timeout: 10000,
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    const data = error.response?.data as unknown;
    let message: string | undefined;
    if (typeof data === "string") {
      message = data;
    } else if (
      data &&
      typeof data === "object" &&
      "message" in (data as Record<string, unknown>)
    ) {
      const m = (data as { message?: unknown }).message;
      message = typeof m === "string" ? m : undefined;
    }
    return Promise.reject(
      new Error(message || error.message || "Request failed")
    );
  }
);

export async function getInventory(): Promise<Inventory> {
  const res = await api.get<Inventory>("/store/inventory");
  return res.data;
}

export async function getPetsByStatus(status: PetStatus): Promise<Pet[]> {
  const res = await api.get<Pet[]>("/pet/findByStatus", { params: { status } });
  return res.data;
}

export async function deletePet(id: number): AxiosPromise {
  const res = await api.delete(`/pet/${id}`);
  return res;
}

export async function getPetsByTags(tags: string[]): Promise<Pet[]> {
  // Build query with repeated keys: tags=tag1&tags=tag2
  const usp = new URLSearchParams();
  tags.forEach((t) => usp.append("tags", t));
  const res = await api.get<Pet[]>(`/pet/findByTags?${usp.toString()}`);
  return res.data;
}

export async function updatePet(pet: Pet): Promise<Pet> {
  const res = await api.put<Pet>("/pet", pet, {
    headers: { "Content-Type": "application/json" },
  });
  return res.data;
}

export async function login(username: string, password: string): AxiosPromise {
  const res = await api.get<string>("/user/login", {
    params: { username, password },
  });
  return res;
}

export async function logout(): AxiosPromise<string> {
  const res = await api.get<string>("/user/logout");
  return res;
}

export async function getProfilebyUsername(
  username: string
): AxiosPromise<IUser> {
  const res = await api.get(`/user/${username}`);
  return res;
}

export const API = {
  getInventory,
  getPetsByStatus,
  getPetsByTags,
  updatePet,
  login,
  logout,
  getProfilebyUsername,
  deletePet,
};
