import crypto from "node:crypto";
import type { DatabaseState } from "../validations/charger.schema";
import type {
  CreateUserInput,
  PublicUser,
  StoredUser,
  UpdateUserInput,
} from "../validations/user.schema";
import type { DomainResult } from "./session-lifecycle";

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function countActiveAdmins(users: StoredUser[]): number {
  return users.filter((u) => u.role === "admin" && u.isActive).length;
}

export function createUserInState(
  inputState: DatabaseState,
  input: CreateUserInput,
  passwordHash: string,
  now: Date = new Date()
): DomainResult<PublicUser> {
  const state = structuredClone(inputState);
  const normalizedUsername = input.username.trim();
  const exists = state.users.some(
    (u) => u.username.toLowerCase() === normalizedUsername.toLowerCase()
  );

  if (exists) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `ชื่อผู้ใช้ "${normalizedUsername}" มีอยู่ในระบบแล้ว`,
    };
  }

  const timestamp = now.toISOString();
  const newUser: StoredUser = {
    id: `USR-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
    username: normalizedUsername,
    displayName: input.displayName.trim(),
    passwordHash,
    role: input.role,
    isActive: input.isActive,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  state.users.push(newUser);
  return { ok: true, data: toPublicUser(newUser), state };
}

export function updateUserInState(
  inputState: DatabaseState,
  userId: string,
  input: UpdateUserInput,
  nextPasswordHash: string | null,
  actorUserId: string,
  now: Date = new Date()
): DomainResult<PublicUser> {
  const state = structuredClone(inputState);
  const idx = state.users.findIndex((u) => u.id === userId);

  if (idx === -1) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: `ไม่พบผู้ใช้งานรหัส ${userId}`,
    };
  }

  const target = state.users[idx];
  if (target.id === actorUserId && !input.isActive) {
    return {
      ok: false,
      code: "BAD_REQUEST",
      error: "ไม่สามารถปิดการใช้งานบัญชีที่กำลังล็อกอินอยู่ได้",
    };
  }

  const wasActiveAdmin = target.role === "admin" && target.isActive;
  const willBeActiveAdmin = input.role === "admin" && input.isActive;
  if (wasActiveAdmin && !willBeActiveAdmin && countActiveAdmins(state.users) <= 1) {
    return {
      ok: false,
      code: "BAD_REQUEST",
      error: "ต้องมีผู้ดูแลระบบ (Admin) ที่เปิดใช้งานอยู่อย่างน้อย 1 บัญชี",
    };
  }

  const updated: StoredUser = {
    ...target,
    displayName: input.displayName.trim(),
    role: input.role,
    isActive: input.isActive,
    passwordHash: nextPasswordHash ?? target.passwordHash,
    updatedAt: now.toISOString(),
  };

  state.users[idx] = updated;
  return { ok: true, data: toPublicUser(updated), state };
}

export function deleteUserInState(
  inputState: DatabaseState,
  userId: string,
  actorUserId: string
): DomainResult<{ message: string; deletedId: string }> {
  const state = structuredClone(inputState);
  const idx = state.users.findIndex((u) => u.id === userId);

  if (idx === -1) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: `ไม่พบผู้ใช้งานรหัส ${userId}`,
    };
  }

  const target = state.users[idx];
  if (target.id === actorUserId) {
    return {
      ok: false,
      code: "BAD_REQUEST",
      error: "ไม่สามารถลบบัญชีของตัวเองที่กำลังใช้งานอยู่ได้",
    };
  }

  if (target.role === "admin" && target.isActive && countActiveAdmins(state.users) <= 1) {
    return {
      ok: false,
      code: "BAD_REQUEST",
      error: "ไม่สามารถลบผู้ดูแลระบบ (Admin) คนสุดท้ายของระบบได้",
    };
  }

  state.users.splice(idx, 1);
  return {
    ok: true,
    data: {
      message: `ลบผู้ใช้งาน "${target.username}" เรียบร้อยแล้ว`,
      deletedId: target.id,
    },
    state,
  };
}
