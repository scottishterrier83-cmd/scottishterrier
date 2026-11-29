import test from 'node:test';
import assert from 'node:assert/strict';
import {hashPassword,verifyPassword} from '../lib/security.js';
import {slugify,ageAt} from '../lib/utils.js';
import {normalizePostgresUrl} from '../lib/postgres-url.js';

test('password hashes verify only the matching password',()=>{const hash=hashPassword('a long test password');assert.equal(verifyPassword('a long test password',hash),true);assert.equal(verifyPassword('wrong',hash),false)});
test('slug strips accents and punctuation',()=>assert.equal(slugify('Étoile No. 2'),'etoile-no-2'));
test('age is empty without a date of birth',()=>assert.equal(ageAt('', 'en'),''));
test('puppy ages are shown in weeks under twelve weeks',()=>{const now=Date.UTC(2026,0,15),dob='2026-01-01';assert.match(ageAt(dob,'en',now),/2 weeks/)});
test('PostgreSQL legacy SSL aliases become strict verify-full mode',()=>{const input='postgresql://user:pass@example.neon.tech/db?sslmode=require&channel_binding=require';const output=new URL(normalizePostgresUrl(input));assert.equal(output.searchParams.get('sslmode'),'verify-full');assert.equal(output.searchParams.get('channel_binding'),'require')});
test('PostgreSQL verify-full mode stays unchanged',()=>{const input='postgresql://user:pass@example.neon.tech/db?sslmode=verify-full';assert.equal(new URL(normalizePostgresUrl(input)).searchParams.get('sslmode'),'verify-full')});
