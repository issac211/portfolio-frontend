import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "../config/constants";
import {
  createProject,
  deleteProject,
  deleteProjectImage,
  getAllProjects,
  getProject,
  updateProject,
  uploadProjectImage,
  type ProjectQueryOptions,
} from "../services/projectService";
import type { ApiError } from "../types/api";
import type {
  ProjectCreate,
  ProjectResponse,
  ProjectUpdate,
} from "../types/project";

/** Return value contract for the `useProjects` hook. */
export interface UseProjectsReturn {
  projects: ProjectResponse[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<ProjectResponse[]>;
}

/**
 * Custom hook for fetching and managing portfolio projects via React Query.
 *
 * Delegates visibility filtering to the backend via `visible_only` and scopes
 * cache keys by `visibleOnly` while sharing `QUERY_KEYS.projects` for invalidation.
 */
export function useProjects(options?: ProjectQueryOptions): UseProjectsReturn {
  const visibleOnly = options?.visibleOnly ?? false;

  const { data, isLoading, error, refetch } = useQuery<
    ProjectResponse[],
    ApiError
  >({
    queryKey: QUERY_KEYS.projectsList(visibleOnly),
    queryFn: () => getAllProjects({ visibleOnly }),
  });

  const handleRefetch = async (): Promise<ProjectResponse[]> => {
    const result = await refetch();
    return result.data ?? [];
  };

  const errorMessage = error ? error.message || "Failed to load projects" : null;

  return {
    projects: data ?? [],
    isLoading,
    error: errorMessage,
    refetch: handleRefetch,
  };
}

/**
 * Custom hook for fetching and caching an individual project by ID via React Query.
 */
export function useProject(
  id: number | null | undefined,
  options?: ProjectQueryOptions
) {
  const visibleOnly = options?.visibleOnly ?? false;

  return useQuery<ProjectResponse, ApiError>({
    queryKey: id ? QUERY_KEYS.project(id, visibleOnly) : ["projects", "invalid"],
    queryFn: () => getProject(id!, { visibleOnly }),
    enabled: id !== null && id !== undefined && !Number.isNaN(id),
  });
}

/**
 * Mutation hook for creating a project, invalidating QUERY_KEYS.projects on success.
 */
export function useCreateProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation<ProjectResponse, ApiError, ProjectCreate>({
    mutationFn: (data: ProjectCreate) => createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
    },
  });
}

/**
 * Mutation hook for updating a project, invalidating QUERY_KEYS.projects on success.
 */
export function useUpdateProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    ProjectResponse,
    ApiError,
    { id: number; data: ProjectUpdate }
  >({
    mutationFn: ({ id, data }) => updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
    },
  });
}

/**
 * Mutation hook for uploading a project image, invalidating QUERY_KEYS.projects on success.
 */
export function useUploadProjectImageMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    ProjectResponse,
    ApiError,
    { id: number; file: File }
  >({
    mutationFn: ({ id, file }) => uploadProjectImage(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
    },
  });
}

/**
 * Mutation hook for deleting a project, invalidating QUERY_KEYS.projects on success.
 */
export function useDeleteProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, number>({
    mutationFn: (id: number) => deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
    },
  });
}

/**
 * Mutation hook for deleting a project image, invalidating QUERY_KEYS.projects on success.
 */
export function useDeleteProjectImageMutation() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, number>({
    mutationFn: (id: number) => deleteProjectImage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
    },
  });
}


