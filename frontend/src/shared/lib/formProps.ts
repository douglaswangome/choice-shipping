export type FormProps<T> = {
	initialValues: T;
	onSubmit: (values: T) => void;
	onCancel?: () => void;
	submitLabel?: string;
	isSubmitting?: boolean;
}