export interface Submodule {
  id: string;
  name: string;
}

export interface CreateSubmoduleRequest {
  name: string;
  moduleId?: string | null;
}

/** Body of `PUT /api/submodules/{id}` (`UpdateSubmoduleRequest`). */
export interface UpdateSubmoduleRequest {
  name: string;
}
