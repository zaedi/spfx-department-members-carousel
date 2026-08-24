export interface IGraphCollectionResponse<T> {
  value: T[];
  "@odata.nextLink"?: string;
}
