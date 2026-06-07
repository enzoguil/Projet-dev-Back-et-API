import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function hashPassword(password: string) {
    return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verify(password: string, storedHash: string): Promise<boolean> {
    return bcrypt.compare(password, storedHash);
}
