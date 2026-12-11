import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { TestSuite } from "./test-harness";
import { hashPassword, verifyPassword } from "../lib/security/password";
import {
  createSessionToken,
  verifySessionToken,
} from "../lib/security/session-token";
import {
  CreateUserInputSchema,
  UpdateUserInputSchema,
} from "../lib/validations/user.schema";
import {
  createUserInState,
  deleteUserInState,
  updateUserInState,
} from "../lib/domain/user-registry";
import { createInitialDatabaseState } from "../lib/repositories/seed-data";
import { JsonChargerRepository } from "../lib/repositories/json-db.repository";
import { UserService } from "../lib/services/user.service";

export const userAuthSuite = new TestSuite("User & Password CRUD + Auth");

userAuthSuite.test("hashPassword and verifyPassword validate scrypt hashes safely", () => {
  const hash = hashPassword("secret1234");
  assert.ok(hash.startsWith("scrypt$"));
  assert.equal(verifyPassword("secret1234", hash), true);
  assert.equal(verifyPassword("wrongpass", hash), false);
  assert.equal(verifyPassword("secret1234", "invalid-hash"), false);
});

userAuthSuite.test("createSessionToken and verifySessionToken detect tampering and expiry", () => {
  const now = 1_700_000_000_000;
  const token = createSessionToken(
    {
      id: "USR-001",
      username: "admin",
      displayName: "System Admin",
      role: "admin",
      isActive: true,
      createdAt: new Date(now).toISOString(),
      updatedAt: new Date(now).toISOString(),
    },
    now
  );

  const valid = verifySessionToken(token, now + 1000);
  assert.ok(valid);
  assert.equal(valid?.username, "admin");
  assert.equal(valid?.role, "admin");

  // Tampered token fails
  assert.equal(verifySessionToken(`${token}x`, now + 1000), null);

  // Expired token fails
  assert.equal(verifySessionToken(token, now + 86_500_000), null);
});

userAuthSuite.test("CreateUserInputSchema & UpdateUserInputSchema validate boundaries", () => {
  const okCreate = CreateUserInputSchema.safeParse({
    username: "ops_01",
    displayName: "Operator One",
    password: "password123",
    role: "operator",
    isActive: true,
  });
  assert.equal(okCreate.success, true);

  const shortPass = CreateUserInputSchema.safeParse({
    username: "ops_01",
    displayName: "Operator One",
    password: "123",
    role: "operator",
  });
  assert.equal(shortPass.success, false);

  const emptyPassUpdate = UpdateUserInputSchema.safeParse({
    displayName: "Operator Renamed",
    password: "",
    role: "operator",
    isActive: true,
  });
  assert.equal(emptyPassUpdate.success, true);
});

userAuthSuite.test("user domain enforces unique usernames and last-admin protection", () => {
  const state = createInitialDatabaseState();
  const createdAdmin = createUserInState(
    state,
    {
      username: "admin",
      displayName: "Super Admin",
      password: "password123",
      role: "admin",
      isActive: true,
    },
    hashPassword("password123")
  );
  assert.equal(createdAdmin.ok, true);
  if (!createdAdmin.ok) return;

  // Duplicate username rejected
  const dup = createUserInState(
    createdAdmin.state,
    {
      username: "ADMIN",
      displayName: "Dup",
      password: "password123",
      role: "operator",
      isActive: true,
    },
    hashPassword("password123")
  );
  assert.equal(dup.ok, false);
  if (!dup.ok) assert.equal(dup.code, "CONFLICT");

  // Cannot demote or deactivate the last active admin
  const demoteLast = updateUserInState(
    createdAdmin.state,
    createdAdmin.data.id,
    {
      displayName: "Super Admin",
      role: "operator",
      isActive: true,
    },
    null,
    createdAdmin.data.id
  );
  assert.equal(demoteLast.ok, false);
  if (!demoteLast.ok) assert.equal(demoteLast.code, "BAD_REQUEST");

  // Cannot delete self
  const delSelf = deleteUserInState(
    createdAdmin.state,
    createdAdmin.data.id,
    createdAdmin.data.id
  );
  assert.equal(delSelf.ok, false);
  if (!delSelf.ok) assert.equal(delSelf.code, "BAD_REQUEST");
});

userAuthSuite.test("UserService seeds default admin and persists full CRUD + password update", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ev-user-test-"));
  const dbPath = path.join(tmpDir, "db.json");
  try {
    const repo = new JsonChargerRepository(dbPath);
    const service = new UserService(repo);

    // Default admin seeded automatically
    const users = service.listUsers();
    assert.equal(users.length, 1);
    assert.equal(users[0].username, "admin");

    const loginDefault = service.authenticate("admin", "admin1234");
    assert.equal(loginDefault.ok, true);
    if (!loginDefault.ok) return;

    // Create operator
    const created = service.createUser({
      username: "staff01",
      displayName: "Staff One",
      password: "oldpassword",
      role: "operator",
      isActive: true,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;

    assert.equal(service.authenticate("staff01", "oldpassword").ok, true);

    // Update displayName and password
    const updated = service.updateUser(
      created.data.id,
      {
        displayName: "Staff One Updated",
        password: "newpassword",
        role: "operator",
        isActive: true,
      },
      loginDefault.data.id
    );
    assert.equal(updated.ok, true);
    assert.equal(service.authenticate("staff01", "oldpassword").ok, false);
    assert.equal(service.authenticate("staff01", "newpassword").ok, true);

    // Delete operator
    const deleted = service.deleteUser(created.data.id, loginDefault.data.id);
    assert.equal(deleted.ok, true);
    assert.equal(service.listUsers().length, 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
