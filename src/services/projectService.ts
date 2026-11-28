import { apiRequest } from "./apiClient";
import type { ProjectResponse, ProjectCreate, ProjectUpdate } from "../types/project";

/** Query parameters supported by project read endpoints in `api-contract.json`. */
export interface ProjectQueryOptions {
  /** Maps to the `visible_only` query parameter for public filtering. */
  visibleOnly?: boolean;
}

function buildProjectsQuery(options?: ProjectQueryOptions): string {
  if (!options?.visibleOnly) return "";
  const params = new URLSearchParams({ visible_only: "true" });
  return `?${params.toString()}`;
}

/** Fetches all projects. Pass `{ visibleOnly: true }` for public views. No auth required. */
export async function getAllProjects(
  options?: ProjectQueryOptions
): Promise<ProjectResponse[]> {
  return apiRequest<ProjectResponse[]>(
    `/projects/${buildProjectsQuery(options)}`
  );
}

/** Fetches a single project by ID. Pass `{ visibleOnly: true }` for public views. No auth required. */
export async function getProject(
  id: number,
  options?: ProjectQueryOptions
): Promise<ProjectResponse> {
  return apiRequest<ProjectResponse>(
    `/projects/${id}${buildProjectsQuery(options)}`
  );
}

/** Creates a new project. Auth required. */
export async function createProject(
  data: ProjectCreate
): Promise<ProjectResponse> {
  return apiRequest<ProjectResponse>("/projects/", {
    method: "POST",
    body: data,
  });
}

/** Partially updates an existing project. Auth required. */
export async function updateProject(
  id: number,
  data: ProjectUpdate
): Promise<ProjectResponse> {
  return apiRequest<ProjectResponse>(`/projects/${id}`, {
    method: "PATCH",
    body: data,
  });
}

/** Deletes a project. Auth required. */
export async function deleteProject(id: number): Promise<void> {
  return apiRequest<void>(`/projects/${id}`, {
    method: "DELETE",
  });
}

/** Uploads an image for a specific project via FormData. Auth required. */
export async function uploadProjectImage(
  id: number,
  file: File
): Promise<ProjectResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<ProjectResponse>(`/projects/${id}/upload-image`, {
    method: "POST",
    body: formData,
  });
}

/** Removes the image associated with a specific project. Auth required. */
export async function deleteProjectImage(id: number): Promise<void> {
  return apiRequest<void>(`/projects/${id}/image`, {
    method: "DELETE",
  });
}
