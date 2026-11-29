import crypto from 'node:crypto';
export function verifyPassword(password,stored){try{const[salt,hex]=stored.split(':'),actual=crypto.scryptSync(password,salt,64),expected=Buffer.from(hex,'hex');return actual.length===expected.length&&crypto.timingSafeEqual(actual,expected);}catch{return false;}}
export function hashPassword(password,salt=crypto.randomBytes(16).toString('hex')){return `${salt}:${crypto.scryptSync(password,salt,64).toString('hex')}`;}
