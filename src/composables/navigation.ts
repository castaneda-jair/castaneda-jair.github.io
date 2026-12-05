import { ref } from 'vue';
export const activeSection = ref('top');
export const sectionRequest = ref<{ id: string }>();
export const projectListScrollTop = ref(0);

export function projectPreviewLocation(path: string, projectId: string) {
 return { path, state: { projectPreview: projectId } };
}
