import { IGraphCollectionResponse } from "../interfaces/IGraphCollectionResponse";
import { MSGraphClientV3 } from "@microsoft/sp-http";
import { WebPartContext } from "@microsoft/sp-webpart-base";
import { IMember } from "../interfaces/IMember";
import { IGraphUser } from "../interfaces/IGraphUser";

export class GraphService {

  private readonly context: WebPartContext;

  constructor(context: WebPartContext) {
    this.context = context;
  }

  /**
   * Returns the Microsoft Graph client.
   */
  private async getClient(): Promise<MSGraphClientV3> {
    return this.context.msGraphClientFactory.getClient("3");
  }

  /**
   * Get users belonging to a specific department.
   */
    public async getDepartmentMembers(
      department: string
    ): Promise<IMember[]> {

      const normalizedDepartment =
        department?.trim() || "";

      console.log(
        "[DepartmentMembersCarousel] GraphService department:",
        normalizedDepartment
      );

      if (!normalizedDepartment) {
        return [];
      }

      const client = await this.getClient();

      console.log(
        "[DepartmentMembersCarousel] Microsoft Graph client acquired"
      );

      const members: IMember[] = [];

      const escapedDepartment =
        this.escapeODataValue(department.trim());

      const encodedDepartment =
        encodeURIComponent(escapedDepartment);

      let requestUrl =
        `/users?$filter=department eq '${encodedDepartment}'` +
        `&$select=id,displayName,givenName,surname,mail,userPrincipalName,jobTitle,department,officeLocation,mobilePhone,businessPhones`;

      console.log(
        "[DepartmentMembersCarousel] Graph request URL:",
        requestUrl
      );

      try {

        while (requestUrl) {

          console.log(
            "[DepartmentMembersCarousel] Executing Graph request..."
          );

          const response =
            await client
              .api(requestUrl)
              .get() as IGraphCollectionResponse<IGraphUser>;

          console.log(
            "[DepartmentMembersCarousel] Graph response:",
            response
          );

          console.log(
            "[DepartmentMembersCarousel] Graph users returned:",
            response.value?.length || 0
          );

          if (response.value) {

            const users: IMember[] =
              response.value.map(
                (user: IGraphUser): IMember => ({
                  id: user.id,
                  displayName:
                    user.displayName || "",
                  givenName:
                    user.givenName,
                  surname:
                    user.surname,
                  mail:
                    user.mail,
                  userPrincipalName:
                    user.userPrincipalName,
                  jobTitle:
                    user.jobTitle,
                  department:
                    user.department,
                  officeLocation:
                    user.officeLocation,
                  mobilePhone:
                    user.mobilePhone,
                  businessPhones:
                    user.businessPhones || [],
                  initials:
                    this.generateInitials(
                      user.displayName || ""
                    )
                })
              );

            members.push(...users);
          }

          requestUrl =
            response["@odata.nextLink"] || "";
        }

        console.log(
          "[DepartmentMembersCarousel] Total department members:",
          members.length
        );

        return members;

      } catch (error) {

        console.error(
          "[DepartmentMembersCarousel] GraphService.getDepartmentMembers failed:",
          error
        );

        throw error;
      }
    }

  /**
   * Get a user's profile photo.
   */
  public async getUserPhoto(
    userId: string
  ): Promise<string | undefined> {

    if (!userId) {
      return undefined;
    }

    try {

      const client = await this.getClient();

      const photoResponse = await client
        .api(`/users/${userId}/photo/$value`)
        .get();

      if (photoResponse instanceof Blob) {

        return URL.createObjectURL(photoResponse);
      }

      return undefined;

    } catch {

      console.warn(
        `Profile photo unavailable for user ${userId}`
      );

      return undefined;
    }
  }

  /**
   * Escape an OData string.
   */
  private escapeODataValue(
    value: string
  ): string {

    return value.replace(/'/g, "''");
  }

  /**
   * Generate initials for users without profile pictures.
   */
  private generateInitials(
    displayName?: string
  ): string {

    if (!displayName) {
      return "?";
    }

    const parts = displayName
      .trim()
      .split(/\s+/);

    if (parts.length === 1) {

      return parts[0]
        .substring(0, 2)
        .toUpperCase();
    }

    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }
}