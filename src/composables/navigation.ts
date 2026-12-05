import { ref } from 'vue';
import type { HomeSection } from '../lib/paths';

export const activeSection = ref<HomeSection>('top');
export const sectionRequest = ref<{ id: HomeSection }>();
export const projectListScrollTop = ref(0);

export function projectPreviewLocation(path: string, projectId: string) {
 return { path, state: { projectPreview: projectId } };
}
