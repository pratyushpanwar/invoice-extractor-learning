import {hashPassword, verifyPassword} from './utils/password.js';

async function main() {
    const hashed = await hashPassword('pratyush');
    console.log(hashed);

    console.log(await verifyPassword('pratyush', hashed));
}