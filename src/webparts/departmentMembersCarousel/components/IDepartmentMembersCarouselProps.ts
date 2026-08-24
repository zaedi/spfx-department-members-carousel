import { MemberService } from "../services/MemberService";

export interface IDepartmentMembersCarouselProps {

  description: string;

  department: string;

  backgroundColor: string;

  membersPerPage: number;

  memberService: MemberService;
}