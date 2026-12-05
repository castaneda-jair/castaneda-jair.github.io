import projectData from '../content/projects.json';
import experienceData from '../content/experience.json';
export type Experience = (typeof experienceData)[number];
export const projects = [...projectData].sort((a, b) => a.order - b.order);
export type Project = (typeof projects)[number];
const key = (e: Experience) => (e.end ?? '9999-99') + (e.start ?? '');
export const experience = experienceData.filter(e => import.meta.env.DEV || !('draft' in e && e.draft)).sort((a,b) => key(b).localeCompare(key(a)));
export const companies = [...new Set(experience.map(e => e.company))].map(company => ({ ...experience.find(e => e.company === company)!, roles: experience.filter(e => e.company === company) }));
export const formatExperienceDate = (date: string) => date.replaceAll('-', '.');
