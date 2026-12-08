import argon2 from 'argon2';

const ARGON2ID_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 1,
};

let dummyHashPromise = null;

function getDummyHash() {
  if (!dummyHashPromise) {
    dummyHashPromise = argon2.hash('dummy-timing-equalization-secret', ARGON2ID_OPTIONS);
  }
  return dummyHashPromise;
}

/**
 * Hashes a plain-text password using Argon2id.
 */
export async function hashPassword(plainTextPassword) {
  return argon2.hash(plainTextPassword, ARGON2ID_OPTIONS);
}

/**
 * Verifies a plain-text password against an Argon2id hash.
 */
export async function verifyPassword(passwordHash, plainTextPassword) {
  if (!passwordHash) {
    const dummyHash = await getDummyHash();
    await argon2.verify(dummyHash, plainTextPassword).catch(() => false);
    return false;
  }

  try {
    return await argon2.verify(passwordHash, plainTextPassword);
  } catch {
    return false;
  }
}
