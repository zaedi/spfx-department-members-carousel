import { IMember } from "../interfaces/IMember";
import { GraphService } from "./GraphService";

export class MemberService {

  private readonly graphService: GraphService;

  constructor(graphService: GraphService) {
    this.graphService = graphService;
  }

  /**
   * Retrieves members belonging to the specified department.
   */
    public async getDepartmentMembers(
    department: string
  ): Promise<IMember[]> {

    const normalizedDepartment =
      department?.trim() || "";

    console.log(
      "[DepartmentMembersCarousel] MemberService department:",
      normalizedDepartment
    );

    if (!normalizedDepartment) {

      console.warn(
        "[DepartmentMembersCarousel] Department is empty."
      );

      return [];
    }

    try {

      console.log(
        "[DepartmentMembersCarousel] Calling GraphService..."
      );

      const members =
        await this.graphService.getDepartmentMembers(
          normalizedDepartment
        );

      console.log(
        "[DepartmentMembersCarousel] GraphService returned:",
        members
      );

      return members;

    } catch (error) {

      console.error(
        "[DepartmentMembersCarousel] MemberService error:",
        error
      );

      throw error;
    }
  }

  /**
   * Retrieves a user's profile photo.
   */
  public async getUserPhoto(
    userId: string
  ): Promise<string | undefined> {

    if (!userId) {
      return undefined;
    }

    return this.graphService.getUserPhoto(userId);
  }
}