export interface DbUser {
  id:           string;
  email:        string;
  passwordHash: string;
  role:         string;
  isActive:     number;
  createdAt:    string;
  updatedAt:    string;
}
