export interface Project {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string; // emoji e.g. "🚀"
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export type CreateProjectInput = Pick<
  Project,
  "name" | "description" | "color" | "icon"
>;
export type UpdateProjectInput = Partial<
  Pick<Project, "name" | "description" | "color" | "icon">
>;
