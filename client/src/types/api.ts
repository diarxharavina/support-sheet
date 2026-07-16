export type User = {
   id: number;
   name: string;
   email: string;
};

export type ApiMessageResponse = {
   message?: string;
};

export type AuthResponse = ApiMessageResponse & {
   user: User;
};

export type ApiEntry = {
   id: number;
   keyword: string;
   text_content: string;
   created_at?: string;
   updated_at?: string;
   matched_alias?: string;
};

export type SearchApiResponse = ApiMessageResponse & {
   matchType: string;
   exact: boolean;
   result?: ApiEntry;
   results?: ApiEntry[];
};
