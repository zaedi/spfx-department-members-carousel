import { IMember } from "./IMember";

export interface ICarouselProps {
  members: IMember[];
  membersPerPage: number;
  showNavigation: boolean;
  showPagination: boolean;
}