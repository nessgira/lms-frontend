/**
 * A module, as returned by the backend (`ModuleDto`).
 *
 * A module exists on its own and can be linked to zero, one or several courses
 * (backend docs/domain-rules.md §3), so it has no `courseId`.
 */
export interface Module {
  id: string;
  name: string;
}

/** Body of `POST /api/modules` (`CreateModuleRequest`). */
export interface CreateModuleRequest {
  name: string;
  /** Optional: the course to link the new module to right away. */
  courseId?: string | null;
}

/** Body of `PUT /api/modules/{id}` (`UpdateModuleRequest`). */
export interface UpdateModuleRequest {
  name: string;
}
