export interface LinkedInUserInfo {
  sub: string;
  name: string;
  given_name?: string;
  family_name?: string;
  email?: string;
  picture?: string;
}

export interface LinkedInImportResult {
  firstName: string;
  lastName: string;
  email: string | null;
  pictureUrl: string | null;
}
