import type { DatabaseState } from "../validations/charger.schema";
import type {
  CreateUserInput,
  PublicUser,
  StoredUser,
  UpdateUserInput,
} from "../validations/user.schema";
import type { DomainResult } from "../domain/session-lifecycle";
import {
  createUserInState,
  deleteUserInState,
  toPublicUser,
  updateUserInState,
} from "../domain/user-registry";
import { hashPassword, verifyPassword } from "../security/password";
import {
  defaultChargerRepository,
  type ChargerRepository,
} from "../repositories/json-db.repository";

const DEFAULT_ADMIN_USERNAME = "admin";
const DEFAULT_ADMIN_DISPLAY_NAME = "System Admin";

function getDefaultAdminPassword(): string {
  const envPass = process.env.ADMIN_DEFAULT_PASSWORD?.trim();
  return envPass && envPass.length >= 6 ? envPass : "admin1234";
}

export class UserService {
  constructor(private readonly repository: ChargerRepository) {}

  private readStateWithSeededAdmin(now: Date = new Date()): DatabaseState {
    const state = this.repository.readState();
    if (state.users.length > 0) {
      return state;
    }

    const timestamp = now.toISOString();
    const defaultAdmin: StoredUser = {
      id: "USR-ADMIN-001",
      username: DEFAULT_ADMIN_USERNAME,
      displayName: DEFAULT_ADMIN_DISPLAY_NAME,
      passwordHash: hashPassword(getDefaultAdminPassword()),
      role: "admin",
      isActive: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const nextState: DatabaseState = {
      ...state,
      users: [defaultAdmin],
    };
    this.repository.writeState(nextState);
    return nextState;
  }

  listUsers(): PublicUser[] {
    const state = this.readStateWithSeededAdmin();
    return state.users.map(toPublicUser);
  }

  getUserById(userId: string): DomainResult<PublicUser> {
    const state = this.readStateWithSeededAdmin();
    const found = state.users.find((u) => u.id === userId);
    if (!found) {
      return {
        ok: false,
        code: "NOT_FOUND",
        error: `ไม่พบผู้ใช้งานรหัส ${userId}`,
      };
    }
    return { ok: true, data: toPublicUser(found), state };
  }

  getActiveUserById(userId: string): PublicUser | null {
    const state = this.readStateWithSeededAdmin();
    const found = state.users.find((u) => u.id === userId && u.isActive);
    return found ? toPublicUser(found) : null;
  }

  authenticate(username: string, password: string): DomainResult<PublicUser> {
    const state = this.readStateWithSeededAdmin();
    const normalized = username.trim().toLowerCase();
    const user = state.users.find(
      (u) => u.username.toLowerCase() === normalized
    );

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return {
        ok: false,
        code: "BAD_REQUEST",
        error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
      };
    }

    if (!user.isActive) {
      return {
        ok: false,
        code: "BAD_REQUEST",
        error: "บัญชีผู้ใช้งานนี้ถูกปิดการใช้งาน กรุณาติดต่อผู้ดูแลระบบ",
      };
    }

    return { ok: true, data: toPublicUser(user), state };
  }

  createUser(
    input: CreateUserInput,
    now: Date = new Date()
  ): DomainResult<PublicUser> {
    const state = this.readStateWithSeededAdmin(now);
    const passwordHash = hashPassword(input.password);
    const result = createUserInState(state, input, passwordHash, now);
    if (result.ok) {
      this.repository.writeState(result.state);
    }
    return result;
  }

  updateUser(
    userId: string,
    input: UpdateUserInput,
    actorUserId: string,
    now: Date = new Date()
  ): DomainResult<PublicUser> {
    const state = this.readStateWithSeededAdmin(now);
    const nextHash =
      input.password && input.password.length > 0
        ? hashPassword(input.password)
        : null;
    const result = updateUserInState(
      state,
      userId,
      input,
      nextHash,
      actorUserId,
      now
    );
    if (result.ok) {
      this.repository.writeState(result.state);
    }
    return result;
  }

  deleteUser(
    userId: string,
    actorUserId: string
  ): DomainResult<{ message: string; deletedId: string }> {
    const state = this.readStateWithSeededAdmin();
    const result = deleteUserInState(state, userId, actorUserId);
    if (result.ok) {
      this.repository.writeState(result.state);
    }
    return result;
  }
}

export const userService = new UserService(defaultChargerRepository);
