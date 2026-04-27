export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'select';
  options?: string[];
}

export type ModalMode = 'view' | 'edit' | 'create' | 'delete';
