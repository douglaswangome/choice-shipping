export function toOptions(map: Record<string, any>, fields: OptionFields): Option[] {
	return Object.entries(map).map(([key, val]) => {
		if (typeof val === "string") {
			return { value: key, label: val }
		}

		if (!fields) {
			throw new Error(`toOptions: fields is required when map values are not strings`)
		}

		return {
			value: String(val[fields.value] || key),
			label: fields.format(val),
		}
	});
}

export type Option = {
	value: string;
	label: string;
}

export type OptionFields = {
	value: string;
	format: (val: any) => string;
}

// toOptions(patients, {
// 	value: "id",
//  format: (val) => `${val.title} (${val.code})`,
// 	format: (p) =>
// 					 [
// 						 `${p.first_name} ${p.last_name}`,
// 						 `DOB: ${p.date_of_birth}`,
// 						 `Age: ${p.age}`,
// 						 p.email ? `Email: ${p.email}` : null,
// 					 ]
// 					 .filter(Boolean)
// 					 .join(" | "),
// });