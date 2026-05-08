export type Staff = {
	id: string;
	name: string;
	phone: string;
	is_deleted: boolean;
	created_at: string;
	updated_at: string;
};

export type CreateStaffRequest = {
	name: string;
	phone: string;
};

export type UpdateStaffRequest = {
	name: string;
	phone: string;
};

export type StaffFormValues = {
	name: string;
	phone: string;
};