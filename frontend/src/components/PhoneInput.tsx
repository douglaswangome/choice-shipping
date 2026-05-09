import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
	useCombobox,
	Combobox,
	Group,
	ScrollArea,
	InputBase,
	ActionIcon,
	Text,
	type InputBaseProps,
	type PolymorphicComponentProps,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import countries from 'i18n-iso-countries';
import en from 'i18n-iso-countries/langs/en.json';
import {
	getExampleNumber,
	type CountryCode,
	parsePhoneNumberFromString,
	getCountries,
	AsYouType,
	getCountryCallingCode,
} from 'libphonenumber-js';
import examples from 'libphonenumber-js/mobile/examples';
import { IMaskInput } from 'react-imask';
import { CaretDownIcon, CheckCircleIcon } from '@phosphor-icons/react';
import * as Flags from 'country-flag-icons/react/3x2';

countries.registerLocale(en);

const libIsoCountries = countries.getNames('en', { select: 'official' });
const libPhoneNumberCountries = getCountries();

const countryOptionsDataMap = Object.fromEntries(
	libPhoneNumberCountries
	.map((code) => {
		const name = libIsoCountries[code];
		if (!name) return null;

		return [
			code,
			{
				code,
				name,
				callingCode: getCountryCallingCode(code),
			},
		] as [
			CountryCode,
			{
				code: CountryCode;
				name: string;
				callingCode: string;
			},
		];
	})
	.filter((o): o is [CountryCode, { code: CountryCode; name: string; callingCode: string }] => o !== null),
);

const countryOptionsData = Object.values(countryOptionsDataMap);
type Country = (typeof countryOptionsData)[number];

function getFormat(countryCode: CountryCode) {
	const example = getExampleNumber(countryCode, examples)!.formatNational();
	const mask = example.replace(/\d/g, '0');
	return { example, mask };
}

function getInitialDataFromValue(
	value: string | undefined,
	options: {
		initialCountryCode: string;
	},
): {
	country: Country;
	format: ReturnType<typeof getFormat>;
	localValue: string;
} {
	const defaultValue = {
		country: countryOptionsDataMap[options.initialCountryCode],
		format: getFormat(options.initialCountryCode as CountryCode),
		localValue: '',
	};

	if (!value) return defaultValue;

	const phoneNumber = parsePhoneNumberFromString(value);
	if (!phoneNumber || !phoneNumber.country) return defaultValue;

	return {
		country: countryOptionsDataMap[phoneNumber.country],
		localValue: phoneNumber.formatNational(),
		format: getFormat(phoneNumber.country),
	};
}

export type PhoneInputProps = {
	initialCountryCode?: string;
	defaultValue?: string;
} & Omit<
	PolymorphicComponentProps<typeof IMaskInput, InputBaseProps>,
	'onChange' | 'defaultValue'
> & { onChange: (value: string | null) => void };

export function PhoneInput({
	initialCountryCode = 'KE',
	value: _value,
	onChange: _onChange,
	defaultValue,
	...props
}: PhoneInputProps) {
	const [value, onChange] = useUncontrolled({
		value: _value,
		defaultValue,
		onChange: _onChange,
	});

	const initialData = useRef(
		getInitialDataFromValue(value, {
			initialCountryCode: initialCountryCode,
		}),
	);

	const [country, setCountry] = useState(initialData.current.country);
	const [format, setFormat] = useState(initialData.current.format);
	const [localValue, setLocalValue] = useState(initialData.current.localValue);
	const [isSearchingCountry, setIsSearchingCountry] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const lastNotifiedValue = useRef<string | null>(value ?? '');

	const activeMask = isSearchingCountry ? /^\+?[0-9]*$/ : format.mask;

	useEffect(() => {
		let newValue = '';
		if (localValue.trim().length > 0) {
			const asYouType = new AsYouType(country.code);
			asYouType.input(localValue);
			newValue = asYouType.getNumber()?.number ?? '';
		}
		if (newValue !== lastNotifiedValue.current) {
			lastNotifiedValue.current = newValue;
			onChange(newValue);
		}
	}, [country.code, localValue, onChange]);

	useEffect(() => {
		if (typeof value !== 'undefined' && value !== lastNotifiedValue.current) {
			const parsedData = getInitialDataFromValue(value, {
				initialCountryCode,
			});
			lastNotifiedValue.current = value;
			setCountry(parsedData.country);
			setFormat(parsedData.format);
			setLocalValue(parsedData.localValue);
		}
	}, [value, initialCountryCode]);

	const { readOnly, disabled } = props;

	// Expanded width to accommodate Flag + Dialing Code + Caret
	const leftSectionWidth = 90;

	const handleCountryChange = useCallback((newCountry: Country) => {
		setCountry(newCountry);
		setFormat(getFormat(newCountry.code));
		setLocalValue('');
		inputRef.current?.focus();
	}, []);

	return (
		<InputBase<any>
			{...props}
			component={IMaskInput}
			inputRef={inputRef}
			leftSection={
				<CountrySelect
					disabled={disabled || readOnly}
					country={country}
					setCountry={handleCountryChange}
					leftSectionWidth={leftSectionWidth}
				/>
			}
			leftSectionWidth={leftSectionWidth}
			styles={{
				input: {
					paddingLeft: `calc(${leftSectionWidth}px + var(--mantine-spacing-sm))`,
				},
				section: {
					borderRight: '1px solid var(--mantine-color-default-border)',
				},
			}}
			inputMode="numeric"
			mask={activeMask}
			unmask={!isSearchingCountry}
			definitions={{
				'#': /[0-9]/,
			}}
			value={localValue}
			prepare={(str: string) => {
				// If the user types '+', we allow it to pass through
				// even if the mask doesn't expect it.
				return str;
			}}
			onKeyDown={(e: any) => {
				if (e.key === '+') {
					setIsSearchingCountry(true);
					setLocalValue('+');
					// Prevent imask from seeing the '+' and trying to apply the old mask
					e.preventDefault();
				}
			}}
			onAccept={(val: string, maskRef: any) => {
				const rawValue = maskRef.rawInputValue;

				// Detect if user starts typing a '+'
				if (rawValue.startsWith('+')) {
					setIsSearchingCountry(true);

					const potentialCode = rawValue.slice(1);
					const matchedCountry = countryOptionsData.find(c => c.callingCode === potentialCode);

					if (matchedCountry) {
						setCountry(matchedCountry);
						setFormat(getFormat(matchedCountry.code));
						setLocalValue('');
						setIsSearchingCountry(false); // Switch back to normal mask
						maskRef.value = '';
						return;
					}
					setLocalValue(rawValue); // Keep the +25... visible while typing
				} else {
					setIsSearchingCountry(false);
					setLocalValue(val);
				}
			}}
		/>
	);
}

const CountrySelect = memo(function CountrySelect({
	country,
	setCountry,
	disabled,
	leftSectionWidth,
}: {
	country: Country;
	setCountry: (country: Country) => void;
	disabled: boolean | undefined;
	leftSectionWidth: number;
}) {
	const [search, setSearch] = useState('');
	const selectedRef = useRef<HTMLDivElement>(null);

	const combobox = useCombobox({
		onDropdownClose: () => {
			combobox.resetSelectedOption();
			setSearch('');
		},
		onDropdownOpen: () => {
			combobox.focusSearchInput();
			setTimeout(() => {
				selectedRef.current?.scrollIntoView({
					behavior: 'instant',
					block: 'center',
				});
			}, 0);
		},
	});

	const options = countryOptionsData
	.filter((item) => {
		const searchTerm = search.toLowerCase().trim();
		// REVERSE LOOKUP: Allows filtering by name ("kenya") OR by code ("254" or "+254")
		return (
			item.name.toLowerCase().includes(searchTerm) ||
			item.callingCode.includes(searchTerm.replace('+', ''))
		);
	})
	.map((item) => {
		const FlagIcon = Flags[item.code as keyof typeof Flags];
		return (
			<Combobox.Option
				ref={item.code === country.code ? selectedRef : undefined}
				value={item.code}
				key={item.code}
			>
				<Group gap="xs" wrap="nowrap">
					{item.code === country.code ? <CheckCircleIcon weight="bold" size={14} /> : <div style={{ width: 14 }} />}
					{FlagIcon && (
						<FlagIcon style={{ width: 20, height: 'auto', borderRadius: 2, display: 'block' }} />
					)}
					<Text size="sm" style={{ flex: 1 }}>{item.name}</Text>
					<Text size="xs" c="dimmed">
						+{item.callingCode}
					</Text>
				</Group>
			</Combobox.Option>
		);
	});

	useEffect(() => {
		if (search) {
			combobox.selectFirstOption();
		}
	}, [search, combobox]);

	const CurrentFlagIcon = Flags[country.code as keyof typeof Flags];

	return (
		<Combobox
			store={combobox}
			width={280}
			position="bottom-start"
			withArrow
			onOptionSubmit={(val) => {
				setCountry(countryOptionsDataMap[val]);
				combobox.closeDropdown();
			}}
		>
			<Combobox.Target withAriaAttributes={false}>
				<ActionIcon
					variant="transparent"
					onClick={() => combobox.toggleDropdown()}
					size="lg"
					tabIndex={-1}
					disabled={disabled}
					w={leftSectionWidth}
					c="dimmed"
				>
					<Group gap={4} wrap="nowrap" align="center">
						{CurrentFlagIcon && (
							<CurrentFlagIcon style={{ width: 20, height: 'auto', borderRadius: 2, display: 'block' }} />
						)}
						<Text size="sm" c="var(--mantine-color-text)">
							+{country.callingCode}
						</Text>
						<CaretDownIcon weight="bold" size={12} />
					</Group>
				</ActionIcon>
			</Combobox.Target>

			<Combobox.Dropdown>
				<Combobox.Search
					value={search}
					onChange={(event) => setSearch(event.currentTarget.value)}
					placeholder="Search country or code (e.g. +254)"
				/>
				<Combobox.Options>
					<ScrollArea.Autosize mah={220} type="scroll">
						{options.length > 0 ? (
							options
						) : (
							<Combobox.Empty>Not found</Combobox.Empty>
						)}
					</ScrollArea.Autosize>
				</Combobox.Options>
			</Combobox.Dropdown>
		</Combobox>
	);
});