export interface IDepartmentMembersWebPartProps {
  title: string;
  department: string;
  backgroundColor: string;
  textColor: string;
  membersPerPage: number;
  showNavigation: boolean;
  showPagination: boolean;
  autoScroll: boolean;
  autoScrollInterval: number;
}