import { db, setting } from '../db.js';
import { ageAt } from './utils.js';

export const getDogs = async () => db.prepare("SELECT * FROM dogs WHERE published=1 AND archived=0 AND status IN ('Available','Reserved','Upcoming') ORDER BY created_at DESC").all();
export const getHistoricalDogs = async () => db.prepare("SELECT * FROM dogs WHERE published=1 AND show_history=1 AND (status='Sold' OR archived=1) ORDER BY updated_at DESC").all();
export const getDog = async (slug) => db.prepare("SELECT * FROM dogs WHERE slug=? AND published=1 AND ((archived=0 AND status IN ('Available','Reserved','Upcoming')) OR (show_history=1 AND (status='Sold' OR archived=1)))").get(slug);
export const getDogPhotos = async (id) => db.prepare('SELECT * FROM dog_photos WHERE dog_id=? ORDER BY position,id').all(id);
export const getHealth = async (dogId) => (await db.prepare("SELECT * FROM health_records WHERE dog_id=? AND visibility='Published' AND (record_type!='Microchip' OR microchip_visibility!='Hidden') ORDER BY record_date DESC").all(dogId)).map((h) => h.record_type === 'Microchip' && h.microchip_visibility === 'Masked' ? { ...h, value: `••••${String(h.value || '').replace(/\D/g, '').slice(-4)}` } : h);
export const getLitters = async (history) => db.prepare(history ? "SELECT * FROM litters WHERE published=1 AND (status='Completed' OR show_history=1) ORDER BY created_at DESC" : "SELECT * FROM litters WHERE published=1 AND status!='Completed' ORDER BY created_at DESC").all();
export const getLitter = async (slug) => db.prepare('SELECT * FROM litters WHERE slug=? AND published=1').get(slug);
export const getParents = async () => db.prepare('SELECT * FROM parents WHERE published=1 ORDER BY name').all();
export const getParent = async (slug) => db.prepare('SELECT * FROM parents WHERE slug=? AND published=1').get(slug);
export const getFAQs = async (home) => db.prepare(`SELECT * FROM faqs WHERE published=1 ${home ? 'AND show_home=1' : ''} ORDER BY position,id`).all();
export const getArticles = async () => db.prepare('SELECT * FROM articles WHERE published=1 ORDER BY category,title_en').all();
export const getArticle = async (slug) => db.prepare('SELECT * FROM articles WHERE slug=? AND published=1').get(slug);
export const getTestimonials = async () => db.prepare('SELECT * FROM testimonials WHERE published=1 ORDER BY created_at DESC').all();
export const getSetting = setting;
export { ageAt };
