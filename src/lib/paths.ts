export const homeSections = ['top', 'projects', 'experience', 'info'] as const;
export type HomeSection = (typeof homeSections)[number];

export function isHomeSection(value: unknown): value is HomeSection {
 return homeSections.some(section => section === value);
}

export function homeSectionPath(section: HomeSection) {
 return section === 'top' ? '/' : `/${section}`;
}

export function projectPath(id: string) {
 return `/projects/${id}/`;
}
