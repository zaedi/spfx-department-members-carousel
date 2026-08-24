import { WebPartContext } from "@microsoft/sp-webpart-base";

import { GraphService } from "./GraphService";
import { MemberService } from "./MemberService";

export class ServiceFactory {

  /**
   * Creates the MemberService and its dependencies.
   */
  public static createMemberService(
    context: WebPartContext
  ): MemberService {

    const graphService =
      new GraphService(context);

    return new MemberService(
      graphService
    );
  }
}